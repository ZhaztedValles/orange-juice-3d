#!/usr/bin/env bash
# Setup script for the "Orange Juice 3D writer" cloud environment.
# Paste this whole file into: claude.ai/code -> environment settings -> Setup script.
# It runs as root before each session. Once it finishes, the disk is snapshotted and reused by later runs (the cache is
# rebuilt when this script changes, or after about 7 days), so the nightly writer does not re-install Python packages
# and the voice model every night. It does not need the repository: it only installs tools system-wide.
#
# PyPI is very slow from the cloud session (58 kB/s - 1 MB/s measured), so every Python package comes from one
# pre-built bundle on this repo's `writer-deps` release (Linux, CPython 3.11, CPU-only torch; built from
# requirements.txt + requirements-voice.txt + en_core_web_sm). GitHub downloads are fast there. A bundle for another
# Python is made with `pip download --only-binary=:all: --no-deps --python-version 3.X --platform manylinux...` of every
# wheel in the existing bundle (torch from https://download.pytorch.org/whl/cpu; en_core_web_sm copied as is).
set -euo pipefail
export PIP_BREAK_SYSTEM_PACKAGES=1 PIP_DISABLE_PIP_VERSION_CHECK=1 PIP_ROOT_USER_ACTION=ignore
URL=https://github.com/ZhaztedValles/orange-juice-3d/releases/download/writer-deps

# The bundle's compiled wheels only fit one Python version, and kokoro 0.9.4 needs Python < 3.13. The cloud image
# moved from Python 3.11 to 3.13 in early December 2026 ("No matching distribution found for torch==2.15.0"). So:
# Python 3.11 or 3.12 uses its own bundle; any other Python gets a standalone CPython 3.12 (python-build-standalone,
# pinned + checksummed) installed in /opt/python3.12 and linked as `python` / `python3` / `pip` in /usr/local/bin.
pyv() { python -c 'import sys; print(f"{sys.version_info[0]}{sys.version_info[1]}")' 2>/dev/null || echo none; }
if [ "$(pyv)" != 311 ] && [ "$(pyv)" != 312 ]; then
  echo "Python $(pyv) has no bundle: installing a standalone Python 3.12"
  PBS=https://github.com/astral-sh/python-build-standalone/releases/download/20261211/cpython-3.12.16%2B20261211-x86_64-unknown-linux-gnu-install_only.tar.gz
  curl -fsSL --retry 5 -o /tmp/py312.tgz "$PBS"
  echo "cd959f38722c05b785b263c2514ef9fae32ee0f216de415986e673d6af73dda7  /tmp/py312.tgz" | sha256sum -c -
  rm -rf /opt/python3.12 && mkdir -p /opt/python3.12
  tar -xzf /tmp/py312.tgz -C /opt/python3.12 --strip-components=1 && rm /tmp/py312.tgz
  for n in python python3 python3.12 pip pip3; do ln -sf "/opt/python3.12/bin/$n" "/usr/local/bin/$n"; done
  hash -r
fi
PYV=$(pyv)
case "$PYV" in
  311) SHA=98dd5d510fc57243cf26d49414f9219f9e1816a3f1d3b640c8242aae5ccedd7a ;;
  312) SHA=a826ca1a3425cafd11627ae566354311e062e7cb0f352991f54e19efb444f85f ;;
  *) echo "python is still $PYV after installing 3.12 (is /usr/local/bin late in PATH? PATH=$PATH)"; exit 1 ;;
esac

command -v python
python --version
command -v espeak-ng || (apt-get update -q && apt-get install -y -q espeak-ng)   # Kokoro's fallback for unknown words

cd /tmp
curl -fsSL --retry 5 -o oj-wheels.tar "$URL/oj-writer-wheels-py$PYV.tar"
echo "$SHA  oj-wheels.tar" | sha256sum -c -
tar -xf oj-wheels.tar                      # -> /tmp/wheels/*.whl
# --ignore-installed: Debian's own PyYAML 6.0.1 has no RECORD file and cannot be uninstalled
python -m pip install -q --no-index --ignore-installed --find-links /tmp/wheels \
  torch==2.15.0 numpy==2.3.4 scipy==1.16.3 soundfile==0.13.1 pyyaml==6.0.3 pytest==8.4.2 pillow==12.3.0 \
  google-api-python-client==2.185.0 google-auth==2.41.1 tzdata==2026.6 \
  kokoro==0.9.4 "misaki[en]==0.9.4" en_core_web_sm==3.8.0
rm -rf /tmp/wheels oj-wheels.tar

# Download the voice model and the am_michael voice now, into a shared cache that the environment variable
# HF_HOME=/opt/hf-cache points at (set it in the environment's variables too).
export HF_HOME=/opt/hf-cache
mkdir -p "$HF_HOME"
timeout 600 python - <<'EOF'
from kokoro import KPipeline
p = KPipeline(lang_code="a")
n = sum(1 for _ in p("Warm up the voice once.", voice="am_michael", speed=1.2))
print("kokoro warm-up ok", n)
EOF
chmod -R a+rwX "$HF_HOME"
echo "orange-juice writer environment ready"
