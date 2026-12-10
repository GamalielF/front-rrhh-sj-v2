import { Directive } from '@angular/core';

@Directive({
  selector: '[uiDisableContextMenu]',
  standalone: true,
  host: {
    '(contextmenu)': '$event.preventDefault()',
  },
})
export class DisableContextMenuDirective {}
