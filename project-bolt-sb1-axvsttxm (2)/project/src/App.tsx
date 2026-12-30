import { Shell } from './components/Shell';
import { useStore } from './store';

export default function App() {
  const store = useStore();
  return <Shell store={store} />;
}
