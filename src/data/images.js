/**
 * Centralized static asset imports so every page uses Astro's built-in
 * image optimization (astro:assets) without duplicating import paths.
 */
import honeyguideHero from '../assets/images/honeyguide-hero.png';
import lucyPhoto from '../assets/images/Lucy.png';

import card1 from '../assets/images/card-1-identification.png';
import card2 from '../assets/images/card-2-population.png';
import card3 from '../assets/images/card-3-cognitive.png';
import card4 from '../assets/images/card-4-acoustic.png';
import card5 from '../assets/images/card-5-social.png';
import card6 from '../assets/images/card-6-habitat.png';

import caseTnc from '../assets/images/case-tnc.png';
import caseCrayfish from '../assets/images/case-crayfish.png';
import caseBhutan from '../assets/images/case-bhutan.png';
import caseMothboxPanama from '../assets/images/case-mothbox-panama.png';
import caseMothboxPeru from '../assets/images/case-mothbox-peru.png';
import caseMothboxYellowstone from '../assets/images/case-mothbox-yellowstone.png';
import caseOlfactory from '../assets/images/case-olfactory.png';
import caseBuzzcam from '../assets/images/case-buzzcam.png';
import caseCollarid from '../assets/images/case-collarid.png';
import caseLifescience from '../assets/images/case-lifescience.png';

import whyDolphin from '../assets/images/why-dolphin-fishing.png';
import whyCormorant from '../assets/images/why-cormorant-fishing.png';
import whyEagle from '../assets/images/why-eagle-hunter.png';
import whyPigeon from '../assets/images/why-homing-pigeon.png';

import interspeciesLogo from '../assets/logos/interspecies-internet.png';
import dinaLogo from '../assets/logos/dina-lab.png';
import sensorStripBanner from '../assets/images/sensor-strip-banner.jpg';
import demoArchitecture from '../assets/images/demo-architecture.png';
import groveSensorsRow from '../assets/images/grove-sensors-row.png';

export const ASSETS = {
  'honeyguide-hero': honeyguideHero,
  'lucy': lucyPhoto,
  'sensor-strip-banner': sensorStripBanner,
  'demo-architecture': demoArchitecture,
  'grove-sensors-row': groveSensorsRow,

  'card-1-identification': card1,
  'card-2-population': card2,
  'card-3-cognitive': card3,
  'card-4-acoustic': card4,
  'card-5-social': card5,
  'card-6-habitat': card6,

  'case-tnc': caseTnc,
  'case-crayfish': caseCrayfish,
  'case-bhutan': caseBhutan,
  'case-mothbox-panama': caseMothboxPanama,
  'case-mothbox-peru': caseMothboxPeru,
  'case-mothbox-yellowstone': caseMothboxYellowstone,
  'case-olfactory': caseOlfactory,
  'case-buzzcam': caseBuzzcam,
  'case-collarid': caseCollarid,
  'case-lifescience': caseLifescience,

  'why-dolphin': whyDolphin,
  'why-cormorant': whyCormorant,
  'why-eagle': whyEagle,
  'why-pigeon': whyPigeon,

  'interspecies-internet': interspeciesLogo,
  'dina-lab': dinaLogo,
};
