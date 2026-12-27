import type { ComponentChildren } from 'preact';
import { classNames } from '../../shared/ui/class-names.ts';
import './button-bar.css';

export interface ButtonBarProps {
  readonly class?: string;
  readonly children: ComponentChildren;
}

export function ButtonBar({ class: className, children }: ButtonBarProps) {
  return <nav class={classNames('button-bar', className)}>{children}</nav>;
}
