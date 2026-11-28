import { Button } from './Button.jsx';

/** The one primary action on a screen: full width, 56 px tall. */
export function BigButton(props) {
  return <Button size="lg" block {...props} />;
}
