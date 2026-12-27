import './animated-number.css';

export interface AnimatedNumberProps {
  readonly value: number;
}

export function AnimatedNumber({ value }: AnimatedNumberProps) {
  return (
    <b key={value} class="animated-number">
      {value}
    </b>
  );
}
