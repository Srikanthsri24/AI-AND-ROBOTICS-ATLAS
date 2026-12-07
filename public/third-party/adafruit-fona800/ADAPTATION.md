# Atlas FONA800 adaptation

Original hardware: Limor Fried/Ladyada for Adafruit Industries.
Source: https://github.com/adafruit/Adafruit-FONA-800-GSM-Breakout-PCB
Retained board: Adafruit-FONA-800-GSM-Breakout.brd
SHA256: 2f84311c88cc98bf13cf0be18bcf89190a8989865208715919d7f1ede74d1ec2

The original README and full Attribution-ShareAlike3.0 Unported license are retained alongside this notice. The FONA-derived layout JSON, metadata and educational geometry remain under that license. Reproduce the metadata with `python3 scripts/extract-fona800-board.py` from the Atlas repository.

The adaptation retains the source outline, mounting and through-hole positions, top copper routes, header pin order and component footprints. Added three-dimensional heights, connector interiors, display text and SIM-holder envelope are authored teaching geometry, not manufacturer dimensional certification. The u.FL version is represented; no SMA connector is fitted. General fixture and circuit behaviour are authored for the Atlas learning application.
