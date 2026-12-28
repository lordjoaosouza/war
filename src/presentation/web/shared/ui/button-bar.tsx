import type { ComponentChildren } from 'preact';
import './button-bar.css';
import { classNames } from './class-names.ts';

export interface ButtonBarProps {
  readonly class?: string;
  readonly children: ComponentChildren;
}

export function ButtonBar({ class: className, children }: ButtonBarProps) {
  return <nav class={classNames('button-bar', className)}>{children}</nav>;
}
