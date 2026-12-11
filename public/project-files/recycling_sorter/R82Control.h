#pragma once
#include <stdint.h>
#include <math.h>

// Renderer-independent transaction kernel. Hardware adapters must say whether
// angles are measured or estimated; this code does not create shaft feedback.
namespace R82 {
typedef float Real;
enum Phase : uint8_t { Off, Idle, Reading, Aiming, Releasing, Confirming, Closing, Homing, Complete, Fault };
enum Colour : uint8_t { Unavailable, Uncalibrated, Unknown, Blue, Green, NoColour };
enum Action : uint8_t { None, Start, Stop, Reset };
enum Reason : uint8_t {
  NeedsProgram, NoPower, Stopped, Ready, StartNeedsChecks, StartNeedsHome,
  StartNeedsClearExits, WaitingEntry, EntryBlocked, EntryStuck, Settling,
  DriveLost, DetectorLost, CalibrationChanged, GateOpenedEarly, ColourLost,
  ReadingColour, AimBlue, AimGreen, AimReturn, ColourUnsteady, GateOpenDuringAim,
  ExitBlockedBeforeRelease, OpenGate, AimTimeout, TroughMoved, WrongExit,
  WaitingExit, CloseGate, ExitTimeout, IntakeDuringClose, ReturnHome,
  CloseTimeout, InterruptedHome, Recycled, Returned, HomeTimeout
};
struct Detector { bool available; bool blocked; };
struct Drive { bool ready; Real angle; };
struct Input {
  bool logicPowered, storedProgram, calibrated;
  Detector intake, exits[3];
  Colour colour; Real confidence;
  Drive hold, swivel; Action action;
};
struct State {
  Phase phase; Real elapsed, stable; Colour candidate; int8_t route;
  bool exitSeen, intakeSeen; Real clearMs;
  uint32_t rewards, confirmed; Reason reason;
};
struct Position { Real hold, swivel; };
inline State rest() {
  State s = { Off, 0, 0, NoColour, -1, false, false, 0, 0, 0, NeedsProgram };
  return s;
}
inline bool active(Phase p) { return p != Off && p != Idle && p != Complete && p != Fault; }
inline void enter(State &s, Phase p, Reason reason) { s.phase=p; s.reason=reason; s.elapsed=0; s.stable=0; }
inline void fail(State &s, Reason reason) { enter(s, Fault, reason); }
inline bool near(Real a, Real b) { return isfinite(a) && fabsf(a-b) <= .6f; }
inline Real routeAngle(int8_t route) { return route == 0 ? -35 : route == 2 ? 35 : 0; }
inline void clearTransaction(State &s) { s.route=-1; s.candidate=NoColour; s.exitSeen=false; s.intakeSeen=false; s.clearMs=0; }
inline bool exitsClear(const Input &i) { return !i.exits[0].blocked && !i.exits[1].blocked && !i.exits[2].blocked; }
// Invalid time is rejected without mutating state, instead of C++ exceptions.
inline bool step(State &s, const Input &i, Real dt) {
  if (!isfinite(dt) || dt<0 || dt>100) return false;
  s.elapsed+=dt;
  if (!i.logicPowered || !i.storedProgram) {
    const uint32_t rewards=s.rewards, confirmed=s.confirmed;
    s=rest(); s.rewards=rewards; s.confirmed=confirmed;
    s.reason=i.logicPowered?NeedsProgram:NoPower; return true;
  }
  if (i.action==Reset || i.action==Stop) { clearTransaction(s); enter(s,Idle,Stopped); return true; }
  if (s.phase==Off) enter(s,Idle,Ready);
  const bool paths=i.hold.ready && i.swivel.ready && isfinite(i.hold.angle) && isfinite(i.swivel.angle);
  const bool detectors=i.intake.available && i.exits[0].available && i.exits[1].available && i.exits[2].available;
  if (active(s.phase)) {
    if (!paths) { fail(s,DriveLost); return true; }
    if (!detectors) { fail(s,DetectorLost); return true; }
    if (!i.calibrated) { fail(s,CalibrationChanged); return true; }
  }
  if (i.action==Start && (s.phase==Idle || s.phase==Complete)) {
    if (!paths || !detectors || !i.calibrated) { s.reason=StartNeedsChecks; return true; }
    if (!near(i.hold.angle,0) || !near(i.swivel.angle,0)) { s.reason=StartNeedsHome; return true; }
    if (!exitsClear(i)) { s.reason=StartNeedsClearExits; return true; }
    clearTransaction(s); enter(s,Reading,WaitingEntry);
  }
  if (s.phase==Reading) {
    if (i.intake.blocked) {
      s.intakeSeen=true; s.clearMs=0; s.stable=0; s.candidate=NoColour;
      if (s.elapsed>2500) fail(s,EntryStuck); else s.reason=EntryBlocked;
      return true;
    }
    if (!s.intakeSeen) { s.elapsed=0; s.stable=0; s.candidate=NoColour; s.reason=WaitingEntry; return true; }
    s.clearMs+=dt;
    if (s.clearMs<250) { s.reason=Settling; return true; }
    if (!near(i.hold.angle,0)) { fail(s,GateOpenedEarly); return true; }
    if (i.colour==Unavailable || i.colour==Uncalibrated) { fail(s,ColourLost); return true; }
    const Colour candidate=i.colour==Blue||i.colour==Green?i.colour:Unknown;
    const bool trustworthy=candidate==Unknown || i.confidence>=.65f;
    s.stable=trustworthy && s.candidate==candidate?s.stable+dt:0;
    s.candidate=trustworthy?candidate:NoColour; s.reason=ReadingColour;
    if (s.stable>=400) {
      s.route=candidate==Blue?0:candidate==Green?1:2;
      enter(s,Aiming,candidate==Blue?AimBlue:candidate==Green?AimGreen:AimReturn); return true;
    }
    if (s.elapsed>2500) fail(s,ColourUnsteady);
  } else if (s.phase==Aiming) {
    if (!near(i.hold.angle,0)) { fail(s,GateOpenDuringAim); return true; }
    if (!exitsClear(i)) { fail(s,ExitBlockedBeforeRelease); return true; }
    s.stable=near(i.swivel.angle,routeAngle(s.route))?s.stable+dt:0;
    if (s.stable>=180) { enter(s,Releasing,OpenGate); return true; }
    if (s.elapsed>2500) fail(s,AimTimeout);
  } else if (s.phase==Releasing || s.phase==Confirming) {
    if (!near(i.swivel.angle,routeAngle(s.route))) { fail(s,TroughMoved); return true; }
    for (uint8_t n=0;n<3;n++) if (n!=s.route && i.exits[n].blocked) { fail(s,WrongExit); return true; }
    if (near(i.hold.angle,35) && !i.intake.blocked && s.phase==Releasing) enter(s,Confirming,WaitingExit);
    if (i.exits[s.route].blocked) s.exitSeen=true;
    s.stable=s.phase==Confirming && s.exitSeen && !i.exits[s.route].blocked?s.stable+dt:0;
    if (s.stable>=80) { enter(s,Closing,CloseGate); return true; }
    if (s.elapsed>7000) fail(s,ExitTimeout);
  } else if (s.phase==Closing) {
    if (i.intake.blocked) { fail(s,IntakeDuringClose); return true; }
    if (near(i.hold.angle,0)) { enter(s,Homing,ReturnHome); return true; }
    if (s.elapsed>2500) fail(s,CloseTimeout);
  } else if (s.phase==Homing) {
    if (i.intake.blocked || !exitsClear(i)) { fail(s,InterruptedHome); return true; }
    if (near(i.swivel.angle,0)) {
      ++s.confirmed; if (s.route!=2) ++s.rewards;
      enter(s,Complete,s.route==2?Returned:Recycled); return true;
    }
    if (s.elapsed>2500) fail(s,HomeTimeout);
  }
  return true;
}
inline bool position(const State &s, Position &p) {
  if (!active(s.phase)) return false;
  p.hold=s.phase==Releasing||s.phase==Confirming?35:0;
  p.swivel=s.phase==Reading||s.phase==Homing?0:routeAngle(s.route);
  return true;
}
inline bool servoStep(Real actual, Real requested, bool admitted, Real dt, Real &result) {
  if (!isfinite(actual)||!isfinite(requested)||!isfinite(dt)||dt<0||dt>100) return false;
  result=actual;
  if (admitted) { const Real limit=60*dt/1000, delta=requested-actual; result+=fmaxf(-limit,fminf(limit,delta)); }
  return true;
}
} // namespace R82
