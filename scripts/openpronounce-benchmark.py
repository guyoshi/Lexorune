"""Opt-in local English read-speech comparison; no dependency installed by Lexorune.
Run on synthetic or explicitly authorised local audio after licence review.
Pre-cache upstream models separately; do not use real student audio in CI.
"""
import argparse
import json
import os
from pathlib import Path

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("audio", type=Path)
    parser.add_argument("expected_text")
    parser.add_argument("--locale", choices=("en-GB", "en-US"), required=True)
    args = parser.parse_args()
    if not args.audio.is_file() or not args.expected_text.strip():
        parser.error("Provide a local recording and a non-empty read-aloud reference.")
    # No Google reference TTS; fail if the required local model cache is absent.
    os.environ["HF_HUB_OFFLINE"] = "1"
    os.environ["TRANSFORMERS_OFFLINE"] = "1"
    from openpronounce import assess, load_audio
    result = assess(load_audio(str(args.audio)), args.expected_text, lang="en", acoustic=False)
    # Diagnostic only, not a mastery/intent verdict. Local stdout; no persistence.
    print(json.dumps({"engine":"openpronounce","locale":args.locale,
                      "mode":"read-aloud","official":False,"result":result},
                     ensure_ascii=False, default=str))

if __name__ == "__main__":
    main()
