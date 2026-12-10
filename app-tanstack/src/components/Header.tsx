import { useEffect, useState } from 'react';
import { Link, useLocation } from '@app/lib/router';
import Logo from './Logo';
import QuizzButton from './QuizzButton';
import GoogleFavoritesButton from './GoogleFavoritesButton';
import ModalContact from './modals/ModalContact';
import ModalLegal from './modals/ModalLegal';
import useUser from '@app/hooks/useUser';

const Header = () => {
  const { user, logout } = useUser();
  const location = useLocation();
  const [showContactModal, setShowContactModal] = useState(false);
  const [showLegalModal, setShowLegalModal] = useState(false);
  const isQuestionPage = location.pathname.startsWith('/question/');
  const [favoritesMounted, setFavoritesMounted] = useState(false);
  useEffect(() => {
    if (isQuestionPage) setFavoritesMounted(true);
  }, [isQuestionPage]);

  const NavItem = ({ href, children, exact }: { href: string; children: React.ReactNode; exact?: boolean }) => {
    const active = exact ? location.pathname === href : location.pathname.startsWith(href);
    return (
      <li className={`flex h-20 cursor-pointer items-center justify-center text-gray-400 ${active ? 'border-t-[3px] border-yellow-400 text-white' : ''}`}>
        <Link to={href} className="w-full text-center">{children}</Link>
      </li>
    );
  };

  return (
    <>
      <nav className="fixed z-[99] h-20 w-screen bg-quizz-dark px-10 max-lg:h-[60px] max-lg:px-5">
        <div className="mx-auto flex h-full items-center justify-between">
          <div className="flex items-center">
            <Link to="/"><Logo height={32} width={32} /></Link>
            <Link to="/" className="ml-2.5 font-[Merriweather] text-xl font-bold text-white max-lg:hidden">Le Quizz du Berger</Link>
          </div>
          <ul className="flex h-full items-center gap-10 text-[0.8rem] font-medium text-white max-lg:hidden">
            {favoritesMounted && (
              <li className={`flex h-20 items-center ${isQuestionPage ? '' : 'hidden'}`}><GoogleFavoritesButton /></li>
            )}
            <NavItem href="/ia">Discuter avec l'IA</NavItem>
            <NavItem href="/themes"><QuizzButton>Quizz</QuizzButton></NavItem>
            <li className="flex h-20 cursor-pointer items-center text-gray-400"><span onClick={() => setShowContactModal(true)}>Nous contacter</span></li>
            {user?.isLoggedIn ? (
              <li className="flex h-20 cursor-pointer items-center text-gray-400" onClick={logout}><span>{user?.pseudo ? 'Se déconnecter' : 'Recommencer'}</span></li>
            ) : (
              <NavItem href="/login">Se connecter</NavItem>
            )}
          </ul>

        </div>
      </nav>
      <div className="h-20 shrink-0 max-lg:h-[60px]" />

      <ModalLegal isActive={showLegalModal} onClose={() => setShowLegalModal(false)} />
      <ModalContact isActive={showContactModal} onClose={() => setShowContactModal(false)} />
    </>
  );
};

export default Header;
