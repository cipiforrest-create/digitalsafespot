export type Pin={el:HTMLElement;W:number;H:number};
export type FlightUi={
  /** Receives --cx / --cy, the centre of the first sculpture. */
  stage:HTMLElement;
  /** Bottom of the first screen's copy, in pixels from the top of the canvas. */
  copyBottom:()=>number;
  /** Service labels of a station with their cached sizes. */
  pins:(station:number)=>Pin[];
  /** Share of the canvas that stays visible while a phone's browser bar is shown. */
  safe?:()=>number;
  /** The scene changed on its own (backdrop after rotation) and needs a frame. */
  changed?:()=>void;
};
export type FlightMedia=Record<string,string>;
/** cost: milliseconds one frame of the heaviest passage took before the scene was shown. */
export type FlightStats={cost:number;rest:number;display:number;scale:number;smooth:boolean;ceiling:number;ms:number;calls:number;programs:number;textures:number;geometries:number};
export type Flight={
  resize:()=>void;restore:()=>void;dispose:()=>void;
  /** Returns false when nothing was painted (no size yet, or the context is lost). */
  draw:(frame:{progress:number;time:number;dt:number;burst?:number;stationary?:boolean})=>boolean;
  /** The camera has stood still long enough for the full-quality picture. */
  sharp:()=>boolean;
  /** Service index under a point of the canvas, -1 for the main sculpture, null for water and sky. */
  hit:(x:number,y:number,station:number)=>number|null;
  point:(x:number,y:number)=>void;
  rotate:(station:number,dx:number,dy:number)=>void;
  stats:()=>FlightStats;
};
export function flightMedia(base:string,small:boolean):FlightMedia;
export function createFlight(options:{canvas:HTMLCanvasElement;ui:FlightUi;media:FlightMedia;signal?:AbortSignal;strict?:boolean;best?:boolean}):Promise<Flight>;
