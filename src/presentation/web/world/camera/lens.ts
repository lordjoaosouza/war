import { MathUtils } from 'three';

export const FIELD_OF_VIEW_DEGREES = 26;

export const HALF_VIEW_TANGENT = Math.tan(MathUtils.degToRad(FIELD_OF_VIEW_DEGREES / 2));
