import type {Object3D} from 'three';
import {lineObservedStart} from './line-start-contact';import{lineObservedUsb}from'./line-usb-contact';import{lineObservedHarness}from'./line-harness-contact';import{lineResolveCircuit}from'../data/line-workshop-circuit';
/** A deliberately unprogrammed, motor-off Start-path diagnostic. Only the
 * two actual Start leads are admitted; this is not a full circuit/drive test. */
export function lineObservedStartCircuit(root:Object3D,bankEnabled:boolean){const button=lineObservedStart(root),usb=lineObservedUsb(root,bankEnabled),wiring=lineObservedHarness(root,['start-input','start-return']),circuit=lineResolveCircuit({leads:wiring.leads,usbPower:usb.powered,packPower:false,buttonInstalled:button.present,buttonContacts:button.contacts.map(c=>c.engaged),buttonPressed:button.closed,programLoaded:false,controller:{pwm:[0,0],standby:false},optical:[0,0,0]});return{button,usb,wiring,circuit};}
