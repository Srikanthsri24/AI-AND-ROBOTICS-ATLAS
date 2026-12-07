import{locatorWorkshopParts}from'./locator-workshop-parts';import{locatorUsbParts,locatorUsbRestParts}from'./locator-usb';
export const locatorPowerParts=[...locatorWorkshopParts,...locatorUsbParts,...locatorUsbRestParts,
{id:'locator-worktop',label:'Extended assembly worktop',what:'Supports the tracker tray and the separate programming computer.',connection:'It is a mechanical surface. Explicit wires carry all electrical returns.'},
{id:'locator-phone-body',label:'Simulated receiving phone',what:'Shows a separate handset receipt after the virtual network accepts a submitted snapshot.',connection:'No real phone or location service is used. The handset can be unavailable while the modem has already accepted a submission.'},
{id:'locator-phone-display',label:'Simulated message inbox',what:'Displays the actual coordinate text captured by the source sketch and submitted through its AT command sequence.',connection:'A fresh fix plus one stable Send press can request a snapshot. Network acceptance and handset receipt remain separate events.'},
{id:'locator-phone-camera',label:'Phone camera opening',what:'A visual part of the independent receiver phone.',connection:'It is not connected to this location tracker and does not collect images.'},
{id:'locator-phone-key',label:'Phone side key',what:'A separately selectable physical detail on the simulated receiver.',connection:'Handset availability is controlled by the explicit classroom input. This key is not a tracker Send button.'}];
export const locatorPowerPartsById=new Map(locatorPowerParts.map(p=>[p.id,p]));
