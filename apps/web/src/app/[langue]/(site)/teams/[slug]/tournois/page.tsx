import { pageTournois } from '@/composants/PlayedTournaments/pageTournois';

export const dynamic = 'force-dynamic';

const { generateMetadata, Page: PageTournoisTeam } = pageTournois('teams');

export { generateMetadata };
export default PageTournoisTeam;
