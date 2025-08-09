
// This extends the default ParseMeta interface from papaparse
// to include the 'cursor' property which is available in the step callback.
declare module 'papaparse' {
  export interface ParseMeta {
    cursor: number;
  }
}

    