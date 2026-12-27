import { useLayoutEffect, useRef } from 'preact/hooks';
import { fitLine } from './fit-line.ts';
import './fitted-line.css';
import { rootFontSize } from './root-font-size.ts';

export interface FittedLineProps {
  readonly text: string;
  readonly sizeRem: number;
}

export function FittedLine({ text, sizeRem }: FittedLineProps) {
  const line = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const lineElement = line.current!;
    const contentElement = content.current!;
    let isMounted = true;
    const fit = (): void => {
      if (isMounted) fitLine(lineElement, contentElement, sizeRem * rootFontSize());
    };
    fit();
    void document.fonts.ready.then(fit);
    const container = new ResizeObserver(fit);
    container.observe(lineElement.parentElement!);
    return () => {
      isMounted = false;
      container.disconnect();
    };
  }, [text, sizeRem]);

  return (
    <div ref={line} class="fitted-line">
      <span ref={content}>{text}</span>
    </div>
  );
}
