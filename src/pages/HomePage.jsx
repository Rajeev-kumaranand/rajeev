import { useState } from 'react';
import Hero from '../components/sections/Hero/Hero';
import About from '../components/sections/About/About';
import Skills from '../components/sections/Skills/Skills';
import Projects from '../components/sections/Projects/Projects';
import Experience from '../components/sections/Experience/Experience';
import QuickAccessPanel from '../components/sections/QuickAccessPanel/QuickAccessPanel';
import Contact from '../components/sections/Contact/Contact';
import ConnectModal from '../components/ui/ConnectModal/ConnectModal';

function HomePage() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <Hero onConnectClick={() => setModalOpen(true)} />
      <About />
      <Skills />
      <Projects />
      <Experience />
      <QuickAccessPanel />
      {/* <Contact /> */}
      <ConnectModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}

export default HomePage;
