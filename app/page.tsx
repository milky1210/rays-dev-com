import Portfolio from '../components/portfolio';
import snapshot from '../public/data/videos.json';
import chapters from '../content/novels/chapters.json';

export default function Home() {
  return <Portfolio initialVideos={snapshot} chapters={chapters.map(({paragraphs, ...chapter}) => chapter)} />;
}
