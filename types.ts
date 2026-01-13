
export enum ScriptElementType {
  SCENE_HEADING = 'scene-heading',
  ACTION = 'action',
  CHARACTER = 'character',
  DIALOGUE = 'dialogue',
  PARENTHETICAL = 'parenthetical',
  TRANSITION = 'transition',
  SHOT = 'shot',
  TITLE = 'title',
  AUTHOR = 'author',
  UNKNOWN = 'unknown'
}

export interface ScriptItem {
  id: string;
  type: ScriptElementType;
  text: string;
  sceneNumber?: string;
}

export interface Scene {
  id: string;
  heading: string;
  items: ScriptItem[];
}

export interface ScriptData {
  title: string;
  author: string;
  scenes: Scene[];
  allElements: ScriptItem[];
}
