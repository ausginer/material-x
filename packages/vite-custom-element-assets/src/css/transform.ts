import {
  composeVisitors,
  transform as t,
  type CustomAtRules,
  type Visitor,
} from 'lightningcss';
import type { SourceMapInput } from 'rolldown';
import type { PropList } from '../utils.ts';
import { createMotionVisitor } from './motion.ts';
import { hasSlottedFallbackVisitor } from './utils.ts';

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export type TransformOptions<C extends CustomAtRules = {}> = Readonly<{
  sourceMap?: boolean;
  minify?: boolean;
  visitor?: Visitor<C>;
  /**
   * The reduced-motion multiplier's name in this build, which a production
   * build renames before `transform` runs. `--_motion` without it.
   */
  motionMultiplier?: string;
  /**
   * Each private custom property's source name, mapped to the name that a
   * production build renames it to before `transform` runs. An error names
   * each property by its source name.
   */
  renamedProperties?: PropList;
}>;

export default function transform(
  input: string,
  fileName = 'unknown.css',
  options?: TransformOptions,
): Readonly<{ code: string; map?: SourceMapInput }> {
  const { code: encoded, map } = t({
    filename: fileName,
    code: encoder.encode(input),
    minify: options?.minify ?? false,
    sourceMap: options?.sourceMap ?? false,
    visitor: composeVisitors([
      hasSlottedFallbackVisitor,
      createMotionVisitor(
        fileName,
        options?.motionMultiplier,
        options?.renamedProperties,
      ),
      ...(options?.visitor ? [options.visitor] : []),
    ]),
  });

  return {
    code: decoder.decode(encoded),
    map: map ? JSON.parse(decoder.decode(map)) : undefined,
  };
}
