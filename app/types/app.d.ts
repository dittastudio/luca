declare namespace Luca {
  export interface ImageDimensions {
    width: number
    height: number
  }

  export interface ImageTransformOptions {
    width: number
    height: number
    smart?: boolean
    quality?: number
    blur?: number
  }

  export interface Theme {
    background: string
    text: string
  }
}
