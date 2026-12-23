/**
 * Centralized static asset imports so every page uses Astro's built-in
 * image optimization (astro:assets) without duplicating import paths.
 */
import honeyguideHero from '../assets/images/honeyguide-hero.png';
import makerFaireDanilo from '../assets/images/maker-faire-shenzhen-danilo.jpg';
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

import cliffStation from '../assets/images/seeed-cliff-station.jpg';
import waterLevelProbe from '../assets/images/seeed-water-level-probe.png';
import liberiaSensors from '../assets/images/seeed-liberia-sensors.jpg';
import liberiaInstallation from '../assets/images/seeed-liberia-installation.jpg';
import ningxiaGreenhouse from '../assets/images/seeed-ningxia-greenhouse.jpg';
import goshPanama from '../assets/images/seeed-gosh-panama.jpg';

import whyDolphin from '../assets/images/why-dolphin-fishing.png';
import whyCormorant from '../assets/images/why-cormorant-fishing.png';
import whyEagle from '../assets/images/why-eagle-hunter.png';
import whyPigeon from '../assets/images/why-homing-pigeon.png';

import interspeciesLogo from '../assets/logos/interspecies-internet.png';
import dinaLogo from '../assets/logos/dina-lab.png';
import sensorStripBanner from '../assets/images/sensor-strip-banner.jpg';
// Open Datalogger (v28 plan): unlabeled 1:1 renders and product photos
import odSceneForest from '../assets/images/od-scene-forest-v5.jpg';
import odSceneCoast from '../assets/images/od-scene-coast-v3.jpg';
import odSceneWetland from '../assets/images/od-scene-wetland-v3.jpg';
import odSceneCold from '../assets/images/od-scene-cold-v4.jpg';
import videoPosterEp01 from '../assets/images/video-poster-ep01.jpg';
import videoPosterEp02 from '../assets/images/video-poster-ep02.jpg';
import kitMissionPack from '../assets/images/kit-mission-pack-v5.jpg';
import kitRephone from '../assets/images/kit-rephone-v4.jpg';
import odPodConfigs from '../assets/images/od-pod-configs-v2.jpg';
import odBase from '../assets/images/od-base.jpg';
import odProTree from '../assets/images/od-pro-tree.jpg';
import odS2110 from '../assets/images/od-s2110.jpg';
import odP1pro from '../assets/images/od-p1pro.jpg';
import odCombo from '../assets/images/od-combo.jpg';
import odT2000c from '../assets/images/od-t2000c.jpg';
import odS2100 from '../assets/images/od-s2100.jpg';
import odRecamera from '../assets/images/od-recamera.jpg';
import odRk3576 from '../assets/images/od-rk3576.jpg';
import groveSensorsRow from '../assets/images/grove-sensors-row.png';

export const ASSETS = {
  'honeyguide-hero': honeyguideHero,
  'maker-faire-danilo': makerFaireDanilo,
  'lucy': lucyPhoto,
  'sensor-strip-banner': sensorStripBanner,
  // Open Datalogger hardware page
  'od-scene-forest': odSceneForest,
  'od-scene-coast': odSceneCoast,
  'od-scene-wetland': odSceneWetland,
  'od-scene-cold': odSceneCold,
  'video-poster-ep01': videoPosterEp01,
  'video-poster-ep02': videoPosterEp02,
  'kit-mission-pack': kitMissionPack,
  'kit-rephone': kitRephone,
  'od-pod-configs': odPodConfigs,
  'od-base': odBase,
  'od-pro-tree': odProTree,
  'od-s2110': odS2110,
  'od-p1pro': odP1pro,
  'od-combo': odCombo,
  'od-t2000c': odT2000c,
  'od-s2100': odS2100,
  'od-recamera': odRecamera,
  'od-rk3576': odRk3576,
  'grove-sensors-row': groveSensorsRow,

  'cliff-station': cliffStation,
  'water-level-probe': waterLevelProbe,
  'liberia-sensors': liberiaSensors,
  'liberia-installation': liberiaInstallation,
  'ningxia-greenhouse': ningxiaGreenhouse,
  'gosh-panama': goshPanama,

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
