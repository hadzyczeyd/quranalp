import { Tutorial } from '@/components/Tutorial';
import { goBack } from '@/lib/nav';

/** Vodič kroz aplikaciju, ponovo (iz „So funktioniert's“). */
export default function Guide() {
  return <Tutorial onDone={goBack} />;
}
