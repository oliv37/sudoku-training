import { Directive, computed, input } from '@angular/core';

type ButtonVariant = 'primary' | 'secondary';

const BASE_CLASSES =
  'cursor-pointer rounded-lg border-2 px-4 py-1 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chain md:landscape:px-5 md:landscape:py-1.5 md:landscape:text-base';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'border-navy bg-navy text-white hover:border-chain hover:bg-chain',
  secondary: 'border-line bg-white text-navy hover:border-navy',
};

@Directive({
  selector: 'button[appButton]',
  host: { '[class]': 'classes()' },
})
export class Button {
  readonly variant = input<ButtonVariant>('primary');

  protected readonly classes = computed(() => `${BASE_CLASSES} ${VARIANT_CLASSES[this.variant()]}`);
}
