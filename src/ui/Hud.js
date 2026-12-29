import logoImage from '../../assets/images/logo.webp';
import { settings } from '../settings';
import { sound } from '../core/sound';
import { version } from '../core/version';
import { playButtonImage } from './playButton';
import { setupSoundButton } from './soundButton';

/**
 * Logo with the "play now" button under it and the sound button.
 * They are HTML elements above the canvas, so a tap on them never touches the flasks.
 */
export class Hud {
  constructor(onPlay) {
    this.logo = document.querySelector('#logo');
    this.playButton = document.querySelector('#play');
    this.soundButton = document.querySelector('#sound');

    this.logo.src = logoImage;
    this.logo.alt = settings.texts.title;

    this.playButton.append(playButtonImage());
    this.playButton.addEventListener('click', () => {
      sound.play('click');
      onPlay();
    });

    setupSoundButton(this.soundButton);
  }

  /** Before the first tap: ad networks do not let it open the store. */
  showStart() {
    this.logo.hidden = false;
    this.playButton.hidden = true;
  }

  showGame() {
    this.playButton.hidden = !version.playButton;
  }

  /** The packshot has its own logo and button, and it is silent. */
  showPackshot() {
    this.logo.hidden = true;
    this.playButton.hidden = true;
    this.soundButton.hidden = true;
  }
}
