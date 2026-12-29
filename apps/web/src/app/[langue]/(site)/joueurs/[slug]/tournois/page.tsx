import { pageTournois } from '@/composants/PlayedTournaments/pageTournois';

export const dynamic = 'force-dynamic';

const { generateMetadata, Page: PageTournoisJoueur } = pageTournois('joueurs');

export { generateMetadata };
export default PageTournoisJoueur;
