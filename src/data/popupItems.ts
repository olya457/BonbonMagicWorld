export type PopupItem = {
  key: string;    
  text: string;   
  img: any;        
};

export const POPUP_ITEMS: PopupItem[] = [
  {
    key: 'Lollipop',
    text: 'Golden Lollipop - a golden version of the spiral lollipop, glowing like a legendary planet.',
    img: require('../assets/item_lollipop.png'),
  },
  {
    key: 'Grapes',
    text: 'Crystal Grapes - a bunch of grapes transformed into transparent crystals.',
    img: require('../assets/item_grapes.png'),
  },
  {
    key: 'Banana',
    text: 'Moon Banana - a banana in the shape of a shining crescent.',
    img: require('../assets/item_banana.png'),
  },
  {
    key: 'Heart',
    text: 'Jelly Heart - a red heart, as if made of transparent marmalade.',
    img: require('../assets/item_heart.png'),
  },
  {
    key: 'Crown',
    text: 'Marshmallow Crown - a small crown made of marshmallows, in soft pink tones.',
    img: require('../assets/item_crown.png'),
  },
  {
    key: 'Bonbon',
    text: 'Rainbow Bonbon - a round candy with rainbow stripes that rotates like a planet.',
    img: require('../assets/item_bonbon.png'),
  },
];
