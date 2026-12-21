import { PiArmchair, PiBathtub, PiCoatHanger, PiDesk, PiTelevisionSimple } from "react-icons/pi";
import { TbToolsKitchen2, TbWashMachine } from "react-icons/tb";

// Each room's icon (data/start.js ROOMS), the same in the questions' room
// cards (Start/StartSteps) and the phone menu's Services (Navbar).
export const ROOM_ICONS = { kitchen: TbToolsKitchen2, vanity: PiBathtub, closet: PiCoatHanger, laundry: TbWashMachine, media: PiTelevisionSimple, office: PiDesk, other: PiArmchair };
