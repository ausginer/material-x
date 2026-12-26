import multilineTextFieldTemplate from './multiline-text-field.tpl.html' with { type: 'html' };
import multilineStyles from './styles/multiline/main.css.ts' with { type: 'css' };
import { TextFieldCore } from './TextFieldCore.ts';

export type {
  TextFieldProperties,
  TextFieldEvents,
  TextFieldCSSProperties,
} from './TextFieldCore.ts';

/**
 * **Validation.** The element has no native validators. `setCustomValidity()`
 * sets its validity and the `error` attribute sets its error display. Nothing
 * else changes either, a form reset included. Set `error` and `required`
 * rather than `aria-invalid` and `aria-required` on the host. Put the error
 * message in the `support` slot.
 *
 * **Description.** The `support` slot and then the `counter` slot describe the field, and the text of a
 * tooltip around it comes after. An `aria-describedby` or
 * `ariaDescribedByElements` on the host replaces them all.
 *
 * **Prerendering.** A value that the user typed in a prerendered field before
 * its script ran is kept with its selection, as the user's value, and no
 * `input` or `change` fires for it. Read `value` when the page's own script
 * starts.
 *
 * @tag mx-multiline-text-field
 *
 * @summary Multiline text fields let users enter and edit multi-line text.
 *
 * @attr {"text"|"numeric"|"tel"|"search"|"url"|"decimal"|"email"|"none"} inputmode -
 * Virtual keyboard hint.
 * @attr {"enter"|"done"|"go"|"next"|"previous"|"search"|"send"} enterkeyhint -
 * What the Enter key of an on-screen keyboard shows. It doesn't change what
 * Enter does, so `send` still adds a line.
 * @attr {boolean} outlined - Enables outlined style.
 * @attr {boolean} disabled - Disables interaction and form participation.
 * @attr {string} name - Name submitted with form data.
 * @attr {string} value - Default value. The field takes it at upgrade and on a
 * form reset, and follows changes to it until the user edits the value or a
 * script sets the `value` property. Setting the property doesn't change the
 * attribute. A clone takes the default value, not the edited value.
 * @attr {boolean} error - Shows the error display: `:state(error)`, Material's
 *   error appearance, and the textarea announced as invalid.
 *   Set by the consumer only.
 * @attr {boolean} required - Announces the control as required. It doesn't
 *   change validity, block submission or make `:required` match.
 * @attr {boolean} readonly - Makes the field read-only and removes it from
 *   validation.
 *
 * @slot label - Label content.
 * @slot support - Supporting text content.
 * @slot counter - Counter content.
 * @slot lead - Leading icon/content.
 * @slot trail - Trailing icon/content.
 * @slot prefix - Prefix content before textarea text.
 * @slot suffix - Suffix content after textarea text.
 *
 * @csspart field - Internal native textarea field.
 * @csspart lead - Leading presenter container.
 * @csspart prefix - Prefix presenter container.
 * @csspart label - Label presenter container.
 * @csspart suffix - Suffix presenter container.
 * @csspart trail - Trailing presenter container.
 * @csspart support - Supporting text presenter container.
 * @csspart counter - Counter presenter container.
 *
 * @cssstate focus-visible - The native textarea matches `:focus-visible`, which the
 * element itself never does.
 *
 * @cssprop --md-text-field-container-height - Overrides field height. Above
 * the container height token, 56px, the label, the first line and the icons
 * stay where they are at that height, and the rest of the height is below
 * them.
 * @cssprop --md-text-field-input-line-height - Overrides input line height.
 * @cssprop --md-text-field-container-padding-inline - Overrides horizontal
 * field padding.
 * @cssprop --md-text-field-container-icon-padding-inline - Overrides icon
 * inline padding.
 * @cssprop --md-text-field-leading-icon-size - Overrides leading icon size.
 * @cssprop --md-text-field-trailing-icon-size - Overrides trailing icon size.
 * @cssprop --md-text-field-focus-duration - Overrides focus transition
 * duration. Under `prefers-reduced-motion: reduce`, the label moves and the
 * prefix and the suffix appear at once, and the label's colour keeps this
 * duration.
 * @cssprop --md-text-field-focus-easing - Overrides focus transition easing.
 * @cssprop --md-text-field-prefix-gap - Overrides gap after prefix content.
 * @cssprop --md-text-field-suffix-gap - Overrides gap before suffix content.
 * @cssprop --md-text-field-supporting-text-row-gap - Overrides gap above
 * supporting text.
 *
 * @event invalid - Fired at the host when a validity check finds it invalid.
 *   It doesn't bubble and is cancelable.
 * @event input - Fired when the textarea value changes.
 * @event change - Fired when value is committed.
 */
export default class MultilineTextField extends TextFieldCore {
  static override formAssociated = true;

  constructor() {
    super(multilineTextFieldTemplate, multilineStyles);
  }
}

customElements.define('mx-multiline-text-field', MultilineTextField);

declare global {
  interface HTMLElementTagNameMap {
    'mx-multiline-text-field': MultilineTextField;
  }
}
