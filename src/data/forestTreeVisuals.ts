/**
 * Verified 3-Season (Monsoon, Winter, Summer) & 4-Part (Trunk, Leaves, Flowers, Fruit)
 * Photography Index for 64 Vidarbha Forest Trees.
 */
export interface RawTreeMediaSlot {
  url: string;
  thumbnailUrl: string;
  photographer: string;
  license: string;
  source: string;
}

export interface RawTreeMediaSet {
  monsoon: RawTreeMediaSlot;
  winter: RawTreeMediaSlot;
  summer: RawTreeMediaSlot;
  trunk: RawTreeMediaSlot;
  leaves: RawTreeMediaSlot;
  flowers: RawTreeMediaSlot;
  fruit: RawTreeMediaSlot;
}

import { VIDARBHA_NEW_TREE_VISUALS } from './vidarbhaNewMedia';

export const VIDARBHA_TREE_VISUALS: Record<string, RawTreeMediaSet> = {
  "tectona_grandis": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/89272636/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/89272636/medium.jpeg",
      "photographer": "Elias",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/63884313/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/63884313/medium.jpg",
      "photographer": "rolandwirth",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/391781852/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/391781852/medium.jpeg",
      "photographer": "SONU KUMAR",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/1/1b/Bark_%28Tectona_grandis%29_I_IMG_6079.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/1/1b/Bark_%28Tectona_grandis%29_I_IMG_6079.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "J.M.Garg",
      "license": "CC BY-SA 3.0",
      "source": "Wikimedia Commons"
    },
    "leaves": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/31/Fresh_Leaves_of_Teak.jpg/960px-Fresh_Leaves_of_Teak.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/31/Fresh_Leaves_of_Teak.jpg/960px-Fresh_Leaves_of_Teak.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Ramesh Kunnappully",
      "license": "CC BY-SA 4.0",
      "source": "Wikimedia Commons"
    },
    "flowers": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/..._flower_of_teak_tree_%282768049540%29.jpg/960px-..._flower_of_teak_tree_%282768049540%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/..._flower_of_teak_tree_%282768049540%29.jpg/960px-..._flower_of_teak_tree_%282768049540%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Dinesh Valke from Thane, India",
      "license": "CC BY-SA 2.0",
      "source": "Wikimedia Commons"
    },
    "fruit": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/6/6b/Flower%2C_fruit_%26_leaves_%28Tectona_Grandis%29_I_IMG_8818.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/6/6b/Flower%2C_fruit_%26_leaves_%28Tectona_Grandis%29_I_IMG_8818.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "J.M.Garg",
      "license": "CC BY-SA 3.0",
      "source": "Wikimedia Commons"
    }
  },
  "butea_monosperma": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/690616023/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/690616023/medium.jpg",
      "photographer": "SONU KUMAR",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/87254822/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/87254822/medium.jpeg",
      "photographer": "Rujuta Vinod",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/248700224/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/248700224/medium.jpg",
      "photographer": "Dinesh Valke",
      "license": "CC BY-SA",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/3/38/STS_001_Butea_monosperma.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/3/38/STS_001_Butea_monosperma.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "SumaTagadur 05:01, 28 March 2007 (UTC)",
      "license": "CC BY-SA 2.5",
      "source": "Wikimedia Commons"
    },
    "leaves": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/c/cb/Dhak_%28Butea_monosperma%29_leaf_in_Kolkata_W_IMG_4225.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/c/cb/Dhak_%28Butea_monosperma%29_leaf_in_Kolkata_W_IMG_4225.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "J.M.Garg",
      "license": "CC BY-SA 3.0",
      "source": "Wikimedia Commons"
    },
    "flowers": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a3/Butea_monosperma-_flower_and_buds_11.JPG/960px-Butea_monosperma-_flower_and_buds_11.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a3/Butea_monosperma-_flower_and_buds_11.JPG/960px-Butea_monosperma-_flower_and_buds_11.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Satheesan.vn",
      "license": "CC BY-SA 3.0",
      "source": "Wikimedia Commons"
    },
    "fruit": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fb/Palasha_%28Kannada-_%E0%B2%AA%E0%B2%B2%E0%B2%BE%E0%B2%B6%29_%282463633131%29.jpg/960px-Palasha_%28Kannada-_%E0%B2%AA%E0%B2%B2%E0%B2%BE%E0%B2%B6%29_%282463633131%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fb/Palasha_%28Kannada-_%E0%B2%AA%E0%B2%B2%E0%B2%BE%E0%B2%B6%29_%282463633131%29.jpg/960px-Palasha_%28Kannada-_%E0%B2%AA%E0%B2%B2%E0%B2%BE%E0%B2%B6%29_%282463633131%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Dinesh Valke from Thane, India",
      "license": "CC BY-SA 2.0",
      "source": "Wikimedia Commons"
    }
  },
  "madhuca_longifolia": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/441133606/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/441133606/medium.jpg",
      "photographer": "SONU KUMAR",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/459169917/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/459169917/medium.jpg",
      "photographer": "SONU KUMAR",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/623268371/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/623268371/medium.jpg",
      "photographer": "Narendra Bhagwat",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/4/45/Bark_of_Madhuca_longifolia.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/4/45/Bark_of_Madhuca_longifolia.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "S. K. Gawali",
      "license": "Public domain",
      "source": "Wikimedia Commons"
    },
    "leaves": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/b/bd/Madhuca_longifolia_var_latifolia_%28Mahua%29_leaves_W_IMG_0247.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/b/bd/Madhuca_longifolia_var_latifolia_%28Mahua%29_leaves_W_IMG_0247.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "J.M.Garg",
      "license": "CC BY 3.0",
      "source": "Wikimedia Commons"
    },
    "flowers": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f4/Mahua_Flowers_1.jpg/960px-Mahua_Flowers_1.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f4/Mahua_Flowers_1.jpg/960px-Mahua_Flowers_1.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Gypsypkd",
      "license": "CC BY-SA 3.0",
      "source": "Wikimedia Commons"
    },
    "fruit": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/0/08/Madhuca_longifolia_var_latifolia_%28Mahua%29_fruit_W_IMG_0245.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/0/08/Madhuca_longifolia_var_latifolia_%28Mahua%29_fruit_W_IMG_0245.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "J.M.Garg",
      "license": "CC BY 3.0",
      "source": "Wikimedia Commons"
    }
  },
  "terminalia_elliptica": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/256750170/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/256750170/medium.jpg",
      "photographer": "Dinesh Valke",
      "license": "CC BY-SA",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/252977739/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/252977739/medium.jpeg",
      "photographer": "Chandu Bandi",
      "license": "CC BY",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/248613973/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/248613973/medium.jpeg",
      "photographer": "Radha Veach",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/c/c6/Terminalia_tomentosa_bark.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/c/c6/Terminalia_tomentosa_bark.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "L. Shyamal",
      "license": "CC BY 2.5",
      "source": "Wikimedia Commons"
    },
    "leaves": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8c/Terminalia_elliptica_-_Indian_Laurel_leaf_at_Nedumpoil_%2828%29.jpg/960px-Terminalia_elliptica_-_Indian_Laurel_leaf_at_Nedumpoil_%2828%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8c/Terminalia_elliptica_-_Indian_Laurel_leaf_at_Nedumpoil_%2828%29.jpg/960px-Terminalia_elliptica_-_Indian_Laurel_leaf_at_Nedumpoil_%2828%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Vinayaraj",
      "license": "CC BY-SA 4.0",
      "source": "Wikimedia Commons"
    },
    "flowers": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/57/Terminalia_elliptica_-_Indian_Laurel_flowers_at_Nedumpoil_%2813%29.jpg/960px-Terminalia_elliptica_-_Indian_Laurel_flowers_at_Nedumpoil_%2813%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/57/Terminalia_elliptica_-_Indian_Laurel_flowers_at_Nedumpoil_%2813%29.jpg/960px-Terminalia_elliptica_-_Indian_Laurel_flowers_at_Nedumpoil_%2813%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Vinayaraj",
      "license": "CC BY-SA 4.0",
      "source": "Wikimedia Commons"
    },
    "fruit": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/90/Terminalia_elliptica_%282464498053%29.jpg/960px-Terminalia_elliptica_%282464498053%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/90/Terminalia_elliptica_%282464498053%29.jpg/960px-Terminalia_elliptica_%282464498053%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Dinesh Valke from Thane, India",
      "license": "CC BY-SA 2.0",
      "source": "Wikimedia Commons"
    }
  },
  "terminalia_arjuna": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/107487700/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/107487700/medium.jpeg",
      "photographer": "Prashanth",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/284422810/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/284422810/medium.jpeg",
      "photographer": "Shiwalee Samant",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/660637880/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/660637880/medium.jpg",
      "photographer": "SHYAM PHARTYAL",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/b/b0/Bark_of_Terminalia_arjuna.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/b/b0/Bark_of_Terminalia_arjuna.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "S. K. Gawali",
      "license": "Public domain",
      "source": "Wikimedia Commons"
    },
    "leaves": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/56/Terminalia_arjuna_leaves_01_by_Line1.JPG/960px-Terminalia_arjuna_leaves_01_by_Line1.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/56/Terminalia_arjuna_leaves_01_by_Line1.JPG/960px-Terminalia_arjuna_leaves_01_by_Line1.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Liné1",
      "license": "CC BY-SA 3.0",
      "source": "Wikimedia Commons"
    },
    "flowers": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/40/Terminalia_arjuna%28Roxb.ex_DC%29W%5EA_-_Flickr_-_lalithamba.jpg/960px-Terminalia_arjuna%28Roxb.ex_DC%29W%5EA_-_Flickr_-_lalithamba.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/40/Terminalia_arjuna%28Roxb.ex_DC%29W%5EA_-_Flickr_-_lalithamba.jpg/960px-Terminalia_arjuna%28Roxb.ex_DC%29W%5EA_-_Flickr_-_lalithamba.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Lalithamba from India",
      "license": "CC BY 2.0",
      "source": "Wikimedia Commons"
    },
    "fruit": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8b/Starr-180406-0759-Terminalia_arjuna-fruit-DOFAW_Arboretum_Hilo-Hawaii_%2840656002364%29.jpg/960px-Starr-180406-0759-Terminalia_arjuna-fruit-DOFAW_Arboretum_Hilo-Hawaii_%2840656002364%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8b/Starr-180406-0759-Terminalia_arjuna-fruit-DOFAW_Arboretum_Hilo-Hawaii_%2840656002364%29.jpg/960px-Starr-180406-0759-Terminalia_arjuna-fruit-DOFAW_Arboretum_Hilo-Hawaii_%2840656002364%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Forest and Kim Starr",
      "license": "CC BY 3.0 us",
      "source": "Wikimedia Commons"
    }
  },
  "terminalia_bellirica": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/248432700/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/248432700/medium.jpeg",
      "photographer": "Radha Veach",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/179912248/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/179912248/medium.jpeg",
      "photographer": "Srinivasan Kasinathan",
      "license": "CC BY",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/119157124/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/119157124/medium.jpg",
      "photographer": "Dinesh Valke",
      "license": "CC BY-SA",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/7/73/Bark_of_Terminalia_belerica.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/7/73/Bark_of_Terminalia_belerica.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "S. K. Gawali",
      "license": "Public domain",
      "source": "Wikimedia Commons"
    },
    "leaves": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ac/Terminalia_belerica_sprouting_young_leaves_in_Bannerghatta_NP_AJTJ_P1010459.jpg/960px-Terminalia_belerica_sprouting_young_leaves_in_Bannerghatta_NP_AJTJ_P1010459.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ac/Terminalia_belerica_sprouting_young_leaves_in_Bannerghatta_NP_AJTJ_P1010459.jpg/960px-Terminalia_belerica_sprouting_young_leaves_in_Bannerghatta_NP_AJTJ_P1010459.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "A. J. T. Johnsingh, WWF-India and NCF",
      "license": "CC BY-SA 4.0",
      "source": "Wikimedia Commons"
    },
    "flowers": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/Terminalia_bellirica_04.JPG/960px-Terminalia_bellirica_04.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/Terminalia_bellirica_04.JPG/960px-Terminalia_bellirica_04.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Forestowlet",
      "license": "CC0",
      "source": "Wikimedia Commons"
    },
    "fruit": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/8/88/Harra_%28Terminalia_chebula%29_fallen_fruit_at_23_Mile%2C_Duars%2C_WB_W_IMG_5900.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/8/88/Harra_%28Terminalia_chebula%29_fallen_fruit_at_23_Mile%2C_Duars%2C_WB_W_IMG_5900.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "J.M.Garg",
      "license": "CC BY-SA 3.0",
      "source": "Wikimedia Commons"
    }
  },
  "phyllanthus_emblica": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/718031117/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/718031117/medium.jpg",
      "photographer": "rajesh rocky",
      "license": "CC BY",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/718031251/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/718031251/medium.jpg",
      "photographer": "rajesh rocky",
      "license": "CC BY",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/264458324/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/264458324/medium.jpeg",
      "photographer": "SONU KUMAR",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/264458352/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/264458352/medium.jpeg",
      "photographer": "SONU KUMAR",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/265303353/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/265303353/medium.jpg",
      "photographer": "Troos van der Merwe",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "flowers": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/261165763/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/261165763/medium.jpeg",
      "photographer": "Sunnetchan",
      "license": "CC BY-NC-ND",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/704468997/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/704468997/medium.jpg",
      "photographer": "Emilie P",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    }
  },
  "diospyros_melanoxylon": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/160438892/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/160438892/medium.jpeg",
      "photographer": "V.Arun",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/160438975/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/160438975/medium.jpeg",
      "photographer": "V.Arun",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/90/Diospyros_melanoxylon.jpg/960px-Diospyros_melanoxylon.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/90/Diospyros_melanoxylon.jpg/960px-Diospyros_melanoxylon.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Delonix",
      "license": "CC BY-SA 3.0",
      "source": "Wikimedia Commons"
    },
    "trunk": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/b/bb/Bark_of_Diospyros_melanoxylon.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/b/bb/Bark_of_Diospyros_melanoxylon.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "S. K. Gawali",
      "license": "Public domain",
      "source": "Wikimedia Commons"
    },
    "leaves": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/9/9f/Diospyros_melanoxylon.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/9/9f/Diospyros_melanoxylon.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "Neha.Vindhya",
      "license": "CC BY-SA 3.0",
      "source": "Wikimedia Commons"
    },
    "flowers": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/186249580/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/186249580/medium.jpeg",
      "photographer": "Shiwalee Samant",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b7/Diospyros_melanoxylon_%288978682629%29.jpg/960px-Diospyros_melanoxylon_%288978682629%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b7/Diospyros_melanoxylon_%288978682629%29.jpg/960px-Diospyros_melanoxylon_%288978682629%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Dinesh Valke from Thane, India",
      "license": "CC BY-SA 2.0",
      "source": "Wikimedia Commons"
    }
  },
  "bombax_ceiba": {
    "monsoon": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/7/77/Bombax_ceiba_423468996.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/7/77/Bombax_ceiba_423468996.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "Simon Tonge",
      "license": "CC0",
      "source": "Wikimedia Commons"
    },
    "winter": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/90/Bombax_ceiba_346686001.jpg/960px-Bombax_ceiba_346686001.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/90/Bombax_ceiba_346686001.jpg/960px-Bombax_ceiba_346686001.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "T R Shankar Raman",
      "license": "CC BY 4.0",
      "source": "Wikimedia Commons"
    },
    "summer": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e7/Bombax_ceiba_Flower_in_Lantau_island%2C_Hong_Kong.JPG/960px-Bombax_ceiba_Flower_in_Lantau_island%2C_Hong_Kong.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e7/Bombax_ceiba_Flower_in_Lantau_island%2C_Hong_Kong.JPG/960px-Bombax_ceiba_Flower_in_Lantau_island%2C_Hong_Kong.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Earth100",
      "license": "CC BY-SA 3.0",
      "source": "Wikimedia Commons"
    },
    "trunk": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/de/Bombax_ceiba_bark_1.jpg/960px-Bombax_ceiba_bark_1.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/de/Bombax_ceiba_bark_1.jpg/960px-Bombax_ceiba_bark_1.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Vinayaraj",
      "license": "CC BY-SA 3.0",
      "source": "Wikimedia Commons"
    },
    "leaves": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/1/1c/Bombax-flower-leaf.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/1/1c/Bombax-flower-leaf.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "Wikimedia Contributor",
      "license": "CC BY-SA 3.0",
      "source": "Wikimedia Commons"
    },
    "flowers": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f0/Bombax_ceiba_flower_in_Ludhiana.jpg/960px-Bombax_ceiba_flower_in_Ludhiana.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f0/Bombax_ceiba_flower_in_Ludhiana.jpg/960px-Bombax_ceiba_flower_in_Ludhiana.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Satdeep Gill",
      "license": "CC BY-SA 4.0",
      "source": "Wikimedia Commons"
    },
    "fruit": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7f/Bombax_ceiba%2C_Fruit_with_Seed%2C_Xiamen%2C_China.JPG/960px-Bombax_ceiba%2C_Fruit_with_Seed%2C_Xiamen%2C_China.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7f/Bombax_ceiba%2C_Fruit_with_Seed%2C_Xiamen%2C_China.JPG/960px-Bombax_ceiba%2C_Fruit_with_Seed%2C_Xiamen%2C_China.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Y1988",
      "license": "CC BY-SA 3.0",
      "source": "Wikimedia Commons"
    }
  },
  "anogeissus_latifolia": {
    "monsoon": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/1/10/Bark_of_Annogeissus_latifolia.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/1/10/Bark_of_Annogeissus_latifolia.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "S.K. Gawali",
      "license": "Public domain",
      "source": "Wikimedia Commons"
    },
    "winter": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1d/Anogeissus_latifolia_%28Roxb_ex_DC%29_Wall_ex_Gill.jpg/960px-Anogeissus_latifolia_%28Roxb_ex_DC%29_Wall_ex_Gill.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1d/Anogeissus_latifolia_%28Roxb_ex_DC%29_Wall_ex_Gill.jpg/960px-Anogeissus_latifolia_%28Roxb_ex_DC%29_Wall_ex_Gill.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Lalithamba",
      "license": "CC BY 2.0",
      "source": "Wikimedia Commons"
    },
    "summer": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6f/Anogeissus_latifolia_at_Masinagudi_%2812%29.jpg/960px-Anogeissus_latifolia_at_Masinagudi_%2812%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6f/Anogeissus_latifolia_at_Masinagudi_%2812%29.jpg/960px-Anogeissus_latifolia_at_Masinagudi_%2812%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Vinayaraj",
      "license": "CC BY-SA 4.0",
      "source": "Wikimedia Commons"
    },
    "trunk": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f6/Anogeissus_latifolia_bark.jpg/960px-Anogeissus_latifolia_bark.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f6/Anogeissus_latifolia_bark.jpg/960px-Anogeissus_latifolia_bark.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Vinayaraj",
      "license": "CC BY-SA 3.0",
      "source": "Wikimedia Commons"
    },
    "leaves": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/53/Anogeissus_latifolia_%2815300678596%29.jpg/960px-Anogeissus_latifolia_%2815300678596%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/53/Anogeissus_latifolia_%2815300678596%29.jpg/960px-Anogeissus_latifolia_%2815300678596%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Dinesh Valke from Thane, India",
      "license": "CC BY-SA 2.0",
      "source": "Wikimedia Commons"
    },
    "flowers": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/78/Anogeissus_latifolia_at_Masinagudi_%282%29.jpg/960px-Anogeissus_latifolia_at_Masinagudi_%282%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/78/Anogeissus_latifolia_at_Masinagudi_%282%29.jpg/960px-Anogeissus_latifolia_at_Masinagudi_%282%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Vinayaraj",
      "license": "CC BY-SA 4.0",
      "source": "Wikimedia Commons"
    },
    "fruit": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/49/Anogeissus_latifolia_%28YS%29_%284%29.jpg/960px-Anogeissus_latifolia_%28YS%29_%284%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/49/Anogeissus_latifolia_%28YS%29_%284%29.jpg/960px-Anogeissus_latifolia_%28YS%29_%284%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "YVSREDDY",
      "license": "CC BY-SA 3.0",
      "source": "Wikimedia Commons"
    }
  },
  "buchanania_lanzan": {
    "monsoon": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3b/Buchanania_lanzana-5-bsi-yercaud-salem-India.jpg/960px-Buchanania_lanzana-5-bsi-yercaud-salem-India.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3b/Buchanania_lanzana-5-bsi-yercaud-salem-India.jpg/960px-Buchanania_lanzana-5-bsi-yercaud-salem-India.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Yercaud-elango",
      "license": "CC BY-SA 4.0",
      "source": "Wikimedia Commons"
    },
    "winter": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ea/%E0%A4%9A%E0%A4%BE%E0%A4%B0%E0%A5%8B%E0%A4%B3%E0%A5%80%2C_%E0%A4%B5%E0%A5%80%E0%A4%B0%E0%A4%AA%E0%A5%81%E0%A4%B0%2C_%E0%A4%B6%E0%A4%B9%E0%A4%BE%E0%A4%A6%E0%A4%BE%2C_%E0%A4%A8%E0%A4%82%E0%A4%A6%E0%A5%81%E0%A4%B0%E0%A4%AC%E0%A4%BE%E0%A4%B0_Tendu%2C_Veerpur%2C_Shahada%2C_Nandurbar_%28Buchanania_lanzan%29.jpg/960px-%E0%A4%9A%E0%A4%BE%E0%A4%B0%E0%A5%8B%E0%A4%B3%E0%A5%80%2C_%E0%A4%B5%E0%A5%80%E0%A4%B0%E0%A4%AA%E0%A5%81%E0%A4%B0%2C_%E0%A4%B6%E0%A4%B9%E0%A4%BE%E0%A4%A6%E0%A4%BE%2C_%E0%A4%A8%E0%A4%82%E0%A4%A6%E0%A5%81%E0%A4%B0%E0%A4%AC%E0%A4%BE%E0%A4%B0_Tendu%2C_Veerpur%2C_Shahada%2C_Nandurbar_%28Buchanania_lanzan%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ea/%E0%A4%9A%E0%A4%BE%E0%A4%B0%E0%A5%8B%E0%A4%B3%E0%A5%80%2C_%E0%A4%B5%E0%A5%80%E0%A4%B0%E0%A4%AA%E0%A5%81%E0%A4%B0%2C_%E0%A4%B6%E0%A4%B9%E0%A4%BE%E0%A4%A6%E0%A4%BE%2C_%E0%A4%A8%E0%A4%82%E0%A4%A6%E0%A5%81%E0%A4%B0%E0%A4%AC%E0%A4%BE%E0%A4%B0_Tendu%2C_Veerpur%2C_Shahada%2C_Nandurbar_%28Buchanania_lanzan%29.jpg/960px-%E0%A4%9A%E0%A4%BE%E0%A4%B0%E0%A5%8B%E0%A4%B3%E0%A5%80%2C_%E0%A4%B5%E0%A5%80%E0%A4%B0%E0%A4%AA%E0%A5%81%E0%A4%B0%2C_%E0%A4%B6%E0%A4%B9%E0%A4%BE%E0%A4%A6%E0%A4%BE%2C_%E0%A4%A8%E0%A4%82%E0%A4%A6%E0%A5%81%E0%A4%B0%E0%A4%AC%E0%A4%BE%E0%A4%B0_Tendu%2C_Veerpur%2C_Shahada%2C_Nandurbar_%28Buchanania_lanzan%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "MGB CEE",
      "license": "CC BY-SA 4.0",
      "source": "Wikimedia Commons"
    },
    "summer": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1f/Buchanania_cochinchinensis_-_flowers.JPG/960px-Buchanania_cochinchinensis_-_flowers.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1f/Buchanania_cochinchinensis_-_flowers.JPG/960px-Buchanania_cochinchinensis_-_flowers.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Delonix",
      "license": "CC BY-SA 3.0",
      "source": "Wikimedia Commons"
    },
    "trunk": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/09/Buchanania_cochinchinensis.JPG/960px-Buchanania_cochinchinensis.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/09/Buchanania_cochinchinensis.JPG/960px-Buchanania_cochinchinensis.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Delonix",
      "license": "CC BY-SA 3.0",
      "source": "Wikimedia Commons"
    },
    "leaves": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/635035279/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/635035279/medium.jpg",
      "photographer": "Kobita Dass Kolli",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "flowers": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/48/Buchanania_lanzana-2-bsi-yercaud-salem-India.jpg/960px-Buchanania_lanzana-2-bsi-yercaud-salem-India.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/48/Buchanania_lanzana-2-bsi-yercaud-salem-India.jpg/960px-Buchanania_lanzana-2-bsi-yercaud-salem-India.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Yercaud-elango",
      "license": "CC BY-SA 4.0",
      "source": "Wikimedia Commons"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/227351095/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/227351095/medium.jpeg",
      "photographer": "Wangworn Sankamethawee",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    }
  },
  "schleichera_oleosa": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/531068045/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/531068045/medium.jpg",
      "photographer": "Hari Mavelikara",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/60798833/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/60798833/medium.jpeg",
      "photographer": "Dr. Ryne D. Rutherford",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/474028827/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/474028827/medium.jpg",
      "photographer": "SONU KUMAR",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/1/17/Schleichera_oleosa_-_K%C3%B6hler%E2%80%93s_Medizinal-Pflanzen-261.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/1/17/Schleichera_oleosa_-_K%C3%B6hler%E2%80%93s_Medizinal-Pflanzen-261.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "Franz Eugen Köhler, Köhler's Medizinal-Pflanzen",
      "license": "Public domain",
      "source": "Wikimedia Commons"
    },
    "leaves": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/531068115/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/531068115/medium.jpg",
      "photographer": "Hari Mavelikara",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "flowers": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/364408546/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/364408546/medium.jpg",
      "photographer": "Sayee Girdhari",
      "license": "CC BY",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/531068173/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/531068173/medium.jpg",
      "photographer": "Hari Mavelikara",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    }
  },
  "ficus_racemosa": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/220673909/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/220673909/medium.jpeg",
      "photographer": "susanneleonhartsberger",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/220673948/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/220673948/medium.jpeg",
      "photographer": "susanneleonhartsberger",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/220673992/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/220673992/medium.jpeg",
      "photographer": "susanneleonhartsberger",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/220674031/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/220674031/medium.jpeg",
      "photographer": "susanneleonhartsberger",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/411826706/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/411826706/medium.jpeg",
      "photographer": "renjus box",
      "license": "CC BY",
      "source": "iNaturalist"
    },
    "flowers": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/435014321/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/435014321/medium.jpeg",
      "photographer": "Wangworn Sankamethawee",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/148286666/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/148286666/medium.jpeg",
      "photographer": "Jacky CUDON",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    }
  },
  "aegle_marmelos": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/570529697/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/570529697/medium.jpg",
      "photographer": "Arpita Pradhan",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/109394711/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/109394711/medium.jpg",
      "photographer": "Dylan Winkler",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/664813490/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/664813490/medium.jpg",
      "photographer": "Manjulata Tudu",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/664813525/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/664813525/medium.jpg",
      "photographer": "Manjulata Tudu",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/570529982/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/570529982/medium.jpg",
      "photographer": "Arpita Pradhan",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "flowers": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/408197870/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/408197870/medium.jpg",
      "photographer": "SONU KUMAR",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/561257417/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/561257417/medium.jpg",
      "photographer": "Ponmani S",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    }
  },
  "mitragyna_parvifolia": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/694642860/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/694642860/medium.jpg",
      "photographer": "Sahil Sharma",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/694645599/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/694645599/medium.jpg",
      "photographer": "Sahil Sharma",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/699541141/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/699541141/medium.jpg",
      "photographer": "Noopur🍀",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/700854182/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/700854182/medium.jpg",
      "photographer": "SONU KUMAR",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/714261054/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/714261054/medium.jpg",
      "photographer": "Om prakash",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "flowers": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/525011755/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/525011755/medium.jpg",
      "photographer": "சூழல் அறிவோம்",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/88522350/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/88522350/medium.jpeg",
      "photographer": "Rujuta Vinod",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    }
  },
  "boswellia_serrata": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/558351954/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/558351954/medium.jpg",
      "photographer": "SONU KUMAR",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/60580387/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/60580387/medium.jpeg",
      "photographer": "Siddarth Machado",
      "license": "CC BY",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/622738530/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/622738530/medium.jpg",
      "photographer": "SONU KUMAR",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/60580343/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/60580343/medium.jpeg",
      "photographer": "Siddarth Machado",
      "license": "CC BY",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/540872746/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/540872746/medium.jpg",
      "photographer": "omar_ali_khan",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "flowers": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/60580323/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/60580323/medium.jpeg",
      "photographer": "Siddarth Machado",
      "license": "CC BY",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/644859390/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/644859390/medium.jpg",
      "photographer": "kailash Raturi",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    }
  },
  "lagerstroemia_parviflora": {
    "monsoon": {
      "url": "https://static.inaturalist.org/photos/739463028/large.jpg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/739463028/medium.jpg",
      "photographer": "Samakshi Tiwari",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/759546343/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/759546343/medium.jpg",
      "photographer": "Kiranmayee K",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/660542812/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/660542812/medium.jpg",
      "photographer": "Ravuri Krishna Chaitanya",
      "license": "CC BY",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/1/15/Bark_of_Lagerstroemia_parviflora.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/1/15/Bark_of_Lagerstroemia_parviflora.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "S. K. Gawali",
      "license": "Public domain",
      "source": "Wikimedia Commons"
    },
    "leaves": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/f/fc/Lagerstroemia_parviflora_fruiting_twig.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/f/fc/Lagerstroemia_parviflora_fruiting_twig.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "Drorchidaceae",
      "license": "CC BY-SA 3.0",
      "source": "Wikimedia Commons"
    },
    "flowers": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/56/Lagerstroemia_parviflora-_flowers.JPG/960px-Lagerstroemia_parviflora-_flowers.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/56/Lagerstroemia_parviflora-_flowers.JPG/960px-Lagerstroemia_parviflora-_flowers.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Delonix",
      "license": "CC BY-SA 3.0",
      "source": "Wikimedia Commons"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/738641046/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/738641046/medium.jpg",
      "photographer": "takakia",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    }
  },
  "dalbergia_latifolia": {
    "monsoon": {
      "url": "https://static.inaturalist.org/photos/742775520/large.jpg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/742775520/medium.jpg",
      "photographer": "Rhythm Parikh",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/677047687/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/677047687/medium.jpg",
      "photographer": "Kobita Dass Kolli",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/661280374/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/661280374/medium.jpg",
      "photographer": "Ravuri Krishna Chaitanya",
      "license": "CC BY",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/757874354/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/757874354/medium.jpg",
      "photographer": "Kobita Dass Kolli",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3a/Leaves_of_Rosewood_Tree.JPG/960px-Leaves_of_Rosewood_Tree.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3a/Leaves_of_Rosewood_Tree.JPG/960px-Leaves_of_Rosewood_Tree.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "VASANTH S.N.",
      "license": "CC BY-SA 3.0",
      "source": "Wikimedia Commons"
    },
    "flowers": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c7/Kala_Shisham_%28Hindi-_%E0%A4%95%E0%A4%BE%E0%A4%B2%E0%A4%BE_%E0%A4%B6%E0%A5%80%E0%A4%B6%E0%A4%AE%29_%282934915586%29.jpg/960px-Kala_Shisham_%28Hindi-_%E0%A4%95%E0%A4%BE%E0%A4%B2%E0%A4%BE_%E0%A4%B6%E0%A5%80%E0%A4%B6%E0%A4%AE%29_%282934915586%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c7/Kala_Shisham_%28Hindi-_%E0%A4%95%E0%A4%BE%E0%A4%B2%E0%A4%BE_%E0%A4%B6%E0%A5%80%E0%A4%B6%E0%A4%AE%29_%282934915586%29.jpg/960px-Kala_Shisham_%28Hindi-_%E0%A4%95%E0%A4%BE%E0%A4%B2%E0%A4%BE_%E0%A4%B6%E0%A5%80%E0%A4%B6%E0%A4%AE%29_%282934915586%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Dinesh Valke from Thane, India",
      "license": "CC BY-SA 2.0",
      "source": "Wikimedia Commons"
    },
    "fruit": {
      "url": "https://static.inaturalist.org/photos/754401385/large.jpg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/754401385/medium.jpg",
      "photographer": "Prabin Poudel",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    }
  },
  "pterocarpus_marsupium": {
    "monsoon": {
      "url": "https://static.inaturalist.org/photos/720097155/large.jpg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/720097155/medium.jpg",
      "photographer": "abhi jith",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/621077115/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/621077115/medium.jpg",
      "photographer": "Dinesh Valke",
      "license": "CC BY-SA",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/655833588/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/655833588/medium.jpg",
      "photographer": "Aadi Kulkarni",
      "license": "CC BY",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/714245404/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/714245404/medium.jpg",
      "photographer": "Om prakash",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e2/Pterocarpus_marsupium_leaves.jpg/960px-Pterocarpus_marsupium_leaves.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e2/Pterocarpus_marsupium_leaves.jpg/960px-Pterocarpus_marsupium_leaves.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Vinayaraj",
      "license": "CC BY-SA 3.0",
      "source": "Wikimedia Commons"
    },
    "flowers": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/79/Pterocarpus_marsupium_flower2.jpg/960px-Pterocarpus_marsupium_flower2.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/79/Pterocarpus_marsupium_flower2.jpg/960px-Pterocarpus_marsupium_flower2.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Amkrishnan",
      "license": "CC BY-SA 4.0",
      "source": "Wikimedia Commons"
    },
    "fruit": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1c/Pterocarpus_marsupium_seed.jpg/960px-Pterocarpus_marsupium_seed.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1c/Pterocarpus_marsupium_seed.jpg/960px-Pterocarpus_marsupium_seed.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Shyamal",
      "license": "CC BY 3.0",
      "source": "Wikimedia Commons"
    }
  },
  "chloroxylon_swietenia": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/719004735/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/719004735/medium.jpg",
      "photographer": "Ravuri Krishna Chaitanya",
      "license": "CC BY",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/615436289/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/615436289/medium.jpg",
      "photographer": "Vikas D Prasad",
      "license": "CC BY-SA",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/763525165/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/763525165/medium.jpg",
      "photographer": "kishore T",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/77/Chloroxylon_swietenia_%28Bherra_1%29.jpg/960px-Chloroxylon_swietenia_%28Bherra_1%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/77/Chloroxylon_swietenia_%28Bherra_1%29.jpg/960px-Chloroxylon_swietenia_%28Bherra_1%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "S.K. Gawali",
      "license": "CC BY 4.0",
      "source": "Wikimedia Commons"
    },
    "leaves": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/756243574/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/756243574/medium.jpg",
      "photographer": "Om prakash",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "flowers": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/Chloroxylon_swietenia_02.JPG/960px-Chloroxylon_swietenia_02.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/Chloroxylon_swietenia_02.JPG/960px-Chloroxylon_swietenia_02.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Forestowlet",
      "license": "CC0",
      "source": "Wikimedia Commons"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/718445544/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/718445544/medium.jpg",
      "photographer": "Ravuri Krishna Chaitanya",
      "license": "CC BY",
      "source": "iNaturalist"
    }
  },
  "soymida_febrifuga": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/738307430/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/738307430/medium.jpg",
      "photographer": "Noopur🍀",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/615168614/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/615168614/medium.jpg",
      "photographer": "Vikas D Prasad",
      "license": "CC BY-SA",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/752887843/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/752887843/medium.jpg",
      "photographer": "Kobita Dass Kolli",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://static.inaturalist.org/photos/719965981/large.jpg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/719965981/medium.jpg",
      "photographer": "Fariha Fatima",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a6/Soymida_febrifuga_%28Roxb.%29_A.Juss._-_Flickr_-_lalithamba.jpg/960px-Soymida_febrifuga_%28Roxb.%29_A.Juss._-_Flickr_-_lalithamba.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a6/Soymida_febrifuga_%28Roxb.%29_A.Juss._-_Flickr_-_lalithamba.jpg/960px-Soymida_febrifuga_%28Roxb.%29_A.Juss._-_Flickr_-_lalithamba.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Lalithamba from India",
      "license": "CC BY 2.0",
      "source": "Wikimedia Commons"
    },
    "flowers": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/736897801/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/736897801/medium.jpg",
      "photographer": "Sharang Sharma",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/719018570/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/719018570/medium.jpg",
      "photographer": "Ravuri Krishna Chaitanya",
      "license": "CC BY",
      "source": "iNaturalist"
    }
  },
  "haldina_cordifolia": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/742554121/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/742554121/medium.jpg",
      "photographer": "Priyanka Suman",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/762974490/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/762974490/medium.jpg",
      "photographer": "Dipendra Maharshi",
      "license": "CC0",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/674447967/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/674447967/medium.jpg",
      "photographer": "Sagar Adhurya",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/c/cd/Bark_of_Adina_cordifolia.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/c/cd/Bark_of_Adina_cordifolia.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "S. K. Gawali",
      "license": "Public domain",
      "source": "Wikimedia Commons"
    },
    "leaves": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/Sambar_stag_eating_Adina_cordifolia_leaves_AJT_Johnsingh_P1010303.jpg/960px-Sambar_stag_eating_Adina_cordifolia_leaves_AJT_Johnsingh_P1010303.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/Sambar_stag_eating_Adina_cordifolia_leaves_AJT_Johnsingh_P1010303.jpg/960px-Sambar_stag_eating_Adina_cordifolia_leaves_AJT_Johnsingh_P1010303.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "A. J. T. Johnsingh, WWF-India and NCF",
      "license": "CC BY-SA 3.0",
      "source": "Wikimedia Commons"
    },
    "flowers": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b5/Haldina_cordifolia_%28870235799%29.jpg/960px-Haldina_cordifolia_%28870235799%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b5/Haldina_cordifolia_%28870235799%29.jpg/960px-Haldina_cordifolia_%28870235799%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Dinesh Valke from Thane, India",
      "license": "CC BY-SA 2.0",
      "source": "Wikimedia Commons"
    },
    "fruit": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/1/11/Haldina_cordifolia_%28Haldu%29_in_Ananthagiri_forest%2C_AP_W_IMG_9369.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/1/11/Haldina_cordifolia_%28Haldu%29_in_Ananthagiri_forest%2C_AP_W_IMG_9369.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "J.M.Garg",
      "license": "CC BY 3.0",
      "source": "Wikimedia Commons"
    }
  },
  "cleistanthus_collinus": {
    "monsoon": {
      "url": "https://static.inaturalist.org/photos/734816277/large.jpg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/734816277/medium.jpg",
      "photographer": "Sneha Koppula",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://static.inaturalist.org/photos/599489614/large.jpg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/599489614/medium.jpg",
      "photographer": "Georg H. Engelhard",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://static.inaturalist.org/photos/509046409/large.jpg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/509046409/medium.jpg",
      "photographer": "Rajitha Indunil Welithara",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/703362892/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/703362892/medium.jpg",
      "photographer": "Vikas D Prasad",
      "license": "CC BY-SA",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8c/Cleistanthus_collinus-1-sitheri_hill-dharmapuri-India.jpg/960px-Cleistanthus_collinus-1-sitheri_hill-dharmapuri-India.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8c/Cleistanthus_collinus-1-sitheri_hill-dharmapuri-India.jpg/960px-Cleistanthus_collinus-1-sitheri_hill-dharmapuri-India.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Yercaud-elango",
      "license": "CC BY-SA 4.0",
      "source": "Wikimedia Commons"
    },
    "flowers": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/714428505/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/714428505/medium.jpg",
      "photographer": "Ravuri Krishna Chaitanya",
      "license": "CC BY",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/590049258/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/590049258/medium.jpg",
      "photographer": "Chitra Shanker",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    }
  },
  "lannea_coromandelica": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/732330769/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/732330769/medium.jpg",
      "photographer": "Om prakash",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/763847417/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/763847417/medium.jpg",
      "photographer": "Shikha Sreenivas",
      "license": "CC BY",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/752913805/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/752913805/medium.jpg",
      "photographer": "Kobita Dass Kolli",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/5/59/Bark_of_Lannea_coramandelica.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/5/59/Bark_of_Lannea_coramandelica.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "S. K. Gawali",
      "license": "Public domain",
      "source": "Wikimedia Commons"
    },
    "leaves": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/4/42/Lannea_coromandelica_%28Wodier_Tree%29_fruits_in_Hyderabd_W_IMG_7568.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/4/42/Lannea_coromandelica_%28Wodier_Tree%29_fruits_in_Hyderabd_W_IMG_7568.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "J.M.Garg",
      "license": "CC BY 3.0",
      "source": "Wikimedia Commons"
    },
    "flowers": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/aa/Lannea_coromandelica_%28Houtt.%29_Merr.%3B_branch_with_leaves%2C_flo_Wellcome_V0042611.jpg/960px-Lannea_coromandelica_%28Houtt.%29_Merr.%3B_branch_with_leaves%2C_flo_Wellcome_V0042611.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/aa/Lannea_coromandelica_%28Houtt.%29_Merr.%3B_branch_with_leaves%2C_flo_Wellcome_V0042611.jpg/960px-Lannea_coromandelica_%28Houtt.%29_Merr.%3B_branch_with_leaves%2C_flo_Wellcome_V0042611.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Wikimedia Contributor",
      "license": "CC BY 4.0",
      "source": "Wikimedia Commons"
    },
    "fruit": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/6/69/Indian_Golden_Oriole_%28Oriolus_kundoo%29%2C_eyeing_Lannea_coromandelica_fruit_W_IMG_7421.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/6/69/Indian_Golden_Oriole_%28Oriolus_kundoo%29%2C_eyeing_Lannea_coromandelica_fruit_W_IMG_7421.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "J.M.Garg",
      "license": "CC BY 3.0",
      "source": "Wikimedia Commons"
    }
  },
  "ziziphus_xylopyrus": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/738293195/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/738293195/medium.jpg",
      "photographer": "Noopur🍀",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/466304408/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/466304408/medium.jpg",
      "photographer": "SONU KUMAR",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/663120695/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/663120695/medium.jpg",
      "photographer": "Teja Yantrapalli",
      "license": "CC BY",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/be/Ziziphus_xylopyrus_AJTJ_DSCN0180.jpg/960px-Ziziphus_xylopyrus_AJTJ_DSCN0180.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/be/Ziziphus_xylopyrus_AJTJ_DSCN0180.jpg/960px-Ziziphus_xylopyrus_AJTJ_DSCN0180.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "A. J. T. Johnsingh, WWF-India and NCF",
      "license": "CC BY-SA 4.0",
      "source": "Wikimedia Commons"
    },
    "leaves": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d1/%28Ziziphus_xylopyrus%29_tree_bark_at_Kambalakonda.jpg/960px-%28Ziziphus_xylopyrus%29_tree_bark_at_Kambalakonda.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d1/%28Ziziphus_xylopyrus%29_tree_bark_at_Kambalakonda.jpg/960px-%28Ziziphus_xylopyrus%29_tree_bark_at_Kambalakonda.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Adityamadhav83",
      "license": "CC BY-SA 4.0",
      "source": "Wikimedia Commons"
    },
    "flowers": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/da/Ziziphus_xylopyrus_-_fruits.JPG/960px-Ziziphus_xylopyrus_-_fruits.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/da/Ziziphus_xylopyrus_-_fruits.JPG/960px-Ziziphus_xylopyrus_-_fruits.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Delonix",
      "license": "CC BY-SA 3.0",
      "source": "Wikimedia Commons"
    },
    "fruit": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f6/Raw_woody-fruited_jujube_fruits_%28Ziziphus_xylopyrus%29_at_Kambalakonda_Wildlife_Sanctuary_01.jpg/960px-Raw_woody-fruited_jujube_fruits_%28Ziziphus_xylopyrus%29_at_Kambalakonda_Wildlife_Sanctuary_01.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f6/Raw_woody-fruited_jujube_fruits_%28Ziziphus_xylopyrus%29_at_Kambalakonda_Wildlife_Sanctuary_01.jpg/960px-Raw_woody-fruited_jujube_fruits_%28Ziziphus_xylopyrus%29_at_Kambalakonda_Wildlife_Sanctuary_01.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Adityamadhav83",
      "license": "CC BY-SA 4.0",
      "source": "Wikimedia Commons"
    }
  },
  "sterculia_urens": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/762456117/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/762456117/medium.jpg",
      "photographer": "Sahil Sharma",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/762283149/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/762283149/medium.jpg",
      "photographer": "Cane and Camera",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/758397189/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/758397189/medium.jpg",
      "photographer": "Vijay Dhasmana",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6d/Sterculia_urens_%28Indian_Ghost_Tree%29.jpg/960px-Sterculia_urens_%28Indian_Ghost_Tree%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6d/Sterculia_urens_%28Indian_Ghost_Tree%29.jpg/960px-Sterculia_urens_%28Indian_Ghost_Tree%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "In Transit",
      "license": "CC BY-SA 4.0",
      "source": "Wikimedia Commons"
    },
    "leaves": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/36/Sterculia_urens_1.jpg/960px-Sterculia_urens_1.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/36/Sterculia_urens_1.jpg/960px-Sterculia_urens_1.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Lalithamba from India",
      "license": "CC BY 2.0",
      "source": "Wikimedia Commons"
    },
    "flowers": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/35/Sterculia_urens_inflorescence_01.jpg/960px-Sterculia_urens_inflorescence_01.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/35/Sterculia_urens_inflorescence_01.jpg/960px-Sterculia_urens_inflorescence_01.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "KATHERINE WAGNER-REISS",
      "license": "CC BY-SA 4.0",
      "source": "Wikimedia Commons"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/760255873/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/760255873/medium.jpg",
      "photographer": "heetvora21",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    }
  },
  "cassia_fistula": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/762290784/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/762290784/medium.jpg",
      "photographer": "renjus box",
      "license": "CC BY",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/763070024/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/763070024/medium.jpg",
      "photographer": "drxiaoya",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/763388632/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/763388632/medium.jpg",
      "photographer": "Okumura Jun",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/763149618/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/763149618/medium.jpg",
      "photographer": "Jaganmayi Himamshu",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/1/1d/Amaltas_%28Cassia_fistula%29_leaves_in_Hyderabad%2C_AP_W_289.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/1/1d/Amaltas_%28Cassia_fistula%29_leaves_in_Hyderabad%2C_AP_W_289.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "J.M.Garg",
      "license": "CC BY-SA 3.0",
      "source": "Wikimedia Commons"
    },
    "flowers": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f0/Cassia_fistula_inflorescence._DSCF8112_%282%29.JPG/960px-Cassia_fistula_inflorescence._DSCF8112_%282%29.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f0/Cassia_fistula_inflorescence._DSCF8112_%282%29.JPG/960px-Cassia_fistula_inflorescence._DSCF8112_%282%29.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Dr. Raju Kasambe",
      "license": "CC BY-SA 3.0",
      "source": "Wikimedia Commons"
    },
    "fruit": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a9/Starr_020630-0002_Cassia_fistula.jpg/960px-Starr_020630-0002_Cassia_fistula.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a9/Starr_020630-0002_Cassia_fistula.jpg/960px-Starr_020630-0002_Cassia_fistula.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Forest &amp; Kim Starr",
      "license": "CC BY 3.0",
      "source": "Wikimedia Commons"
    }
  },
  "bauhinia_racemosa": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/744762177/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/744762177/medium.jpg",
      "photographer": "Paul Antony Mangaly",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/763293544/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/763293544/medium.jpg",
      "photographer": "asiyaahmed",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/702030540/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/702030540/medium.jpg",
      "photographer": "Devendra Bhardwaj",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/2/21/Bauhinia_racemosa_%28Jhinjheri%29_bark_W_IMG_7404.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/2/21/Bauhinia_racemosa_%28Jhinjheri%29_bark_W_IMG_7404.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "J.M.Garg",
      "license": "CC BY 3.0",
      "source": "Wikimedia Commons"
    },
    "leaves": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/4/4d/Jhinjheri_%28Bauhinia_racemosa%29_leaves_%26_fruit_pods_in_Hyderabad%2C_AP_W_IMG_7117.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/4/4d/Jhinjheri_%28Bauhinia_racemosa%29_leaves_%26_fruit_pods_in_Hyderabad%2C_AP_W_IMG_7117.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "J.M.Garg",
      "license": "CC BY-SA 3.0",
      "source": "Wikimedia Commons"
    },
    "flowers": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/760222500/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/760222500/medium.jpg",
      "photographer": "Raja Sekhar Chimirala",
      "license": "CC BY",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://static.inaturalist.org/photos/755831717/large.jpg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/755831717/medium.jpg",
      "photographer": "Shamik Sathe",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    }
  },
  "ficus_benghalensis": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/756794963/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/756794963/medium.jpg",
      "photographer": "Samarth S",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://static.inaturalist.org/photos/763804215/large.jpg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/763804215/medium.jpg",
      "photographer": "Michael Tarselli",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/759154412/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/759154412/medium.jpg",
      "photographer": "oneobserver",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/62/Starr-010914-0080-Ficus_benghalensis-trunk_and_aerial_roots-Lahaina-Maui_%2823914049274%29.jpg/960px-Starr-010914-0080-Ficus_benghalensis-trunk_and_aerial_roots-Lahaina-Maui_%2823914049274%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/62/Starr-010914-0080-Ficus_benghalensis-trunk_and_aerial_roots-Lahaina-Maui_%2823914049274%29.jpg/960px-Starr-010914-0080-Ficus_benghalensis-trunk_and_aerial_roots-Lahaina-Maui_%2823914049274%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Forest and Kim Starr",
      "license": "CC BY 3.0 us",
      "source": "Wikimedia Commons"
    },
    "leaves": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b8/Ficus_benghalensis_banyan_leaf_Bhadrachalam.jpg/960px-Ficus_benghalensis_banyan_leaf_Bhadrachalam.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b8/Ficus_benghalensis_banyan_leaf_Bhadrachalam.jpg/960px-Ficus_benghalensis_banyan_leaf_Bhadrachalam.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Adityamadhav83",
      "license": "CC BY-SA 3.0",
      "source": "Wikimedia Commons"
    },
    "flowers": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/763844713/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/763844713/medium.jpg",
      "photographer": "Paul Antony Mangaly",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d1/Banyan_figs_beside_the_Bangladesh_bank.jpg/960px-Banyan_figs_beside_the_Bangladesh_bank.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d1/Banyan_figs_beside_the_Bangladesh_bank.jpg/960px-Banyan_figs_beside_the_Bangladesh_bank.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Hasnat Abdullah",
      "license": "CC BY-SA 4.0",
      "source": "Wikimedia Commons"
    }
  },
  "ficus_religiosa": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/756735213/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/756735213/medium.jpg",
      "photographer": "Sundhar Rajan",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://static.inaturalist.org/photos/763831785/large.jpg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/763831785/medium.jpg",
      "photographer": "Mikeal Chan",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/763287766/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/763287766/medium.jpg",
      "photographer": "葉子",
      "license": "CC0",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/762998934/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/762998934/medium.jpg",
      "photographer": "劉文心",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/762952463/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/762952463/medium.jpg",
      "photographer": "Sreejith Aditya Jaddu",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "flowers": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/763342083/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/763342083/medium.jpg",
      "photographer": "Ruchi Bhagat",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/762739710/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/762739710/medium.jpg",
      "photographer": "sashank-srinivasan160112",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    }
  },
  "syzygium_cumini": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/754876319/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/754876319/medium.jpg",
      "photographer": "Russell Cumming",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://static.inaturalist.org/photos/762948042/large.jpg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/762948042/medium.jpg",
      "photographer": "Brandon Najarian",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/755003077/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/755003077/medium.jpg",
      "photographer": "apurl05",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/762673214/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/762673214/medium.jpg",
      "photographer": "RISD Nature Lab (Benedict Gagliardi, Collections Manager)",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d1/Syzygium_cumini_Leaves_20020400_2.jpg/960px-Syzygium_cumini_Leaves_20020400_2.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d1/Syzygium_cumini_Leaves_20020400_2.jpg/960px-Syzygium_cumini_Leaves_20020400_2.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Biswarup Ganguly",
      "license": "CC BY 3.0",
      "source": "Wikimedia Commons"
    },
    "flowers": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cc/Syzygium_cumini_flowers.JPG/960px-Syzygium_cumini_flowers.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cc/Syzygium_cumini_flowers.JPG/960px-Syzygium_cumini_flowers.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "B.navez",
      "license": "CC BY-SA 3.0",
      "source": "Wikimedia Commons"
    },
    "fruit": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/00/Java_plum_%28Syzygium_cumini%29_seeds.jpg/960px-Java_plum_%28Syzygium_cumini%29_seeds.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/00/Java_plum_%28Syzygium_cumini%29_seeds.jpg/960px-Java_plum_%28Syzygium_cumini%29_seeds.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Salil Kumar Mukherjee",
      "license": "CC BY-SA 4.0",
      "source": "Wikimedia Commons"
    }
  },
  "careya_arborea": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/741411130/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/741411130/medium.jpg",
      "photographer": "adviks",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/615161054/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/615161054/medium.jpg",
      "photographer": "Vikas D Prasad",
      "license": "CC BY-SA",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/762826144/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/762826144/medium.jpg",
      "photographer": "kishore T",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/752920938/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/752920938/medium.jpg",
      "photographer": "Kobita Dass Kolli",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/b/b6/Careya_arborea_%28Wild_guava%29_leaves_in_Narsapur_forest%2C_AP_W_IMG_0150.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/b/b6/Careya_arborea_%28Wild_guava%29_leaves_in_Narsapur_forest%2C_AP_W_IMG_0150.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "J.M.Garg",
      "license": "CC BY 3.0",
      "source": "Wikimedia Commons"
    },
    "flowers": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e3/Careya_arborea_%28Wild_Guava%29_-_flower.JPG/960px-Careya_arborea_%28Wild_Guava%29_-_flower.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e3/Careya_arborea_%28Wild_Guava%29_-_flower.JPG/960px-Careya_arborea_%28Wild_Guava%29_-_flower.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Delonix",
      "license": "CC BY-SA 3.0",
      "source": "Wikimedia Commons"
    },
    "fruit": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/12/Careya_arborea_fruit_02.jpg/960px-Careya_arborea_fruit_02.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/12/Careya_arborea_fruit_02.jpg/960px-Careya_arborea_fruit_02.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Vijayanrajapuram",
      "license": "CC BY-SA 4.0",
      "source": "Wikimedia Commons"
    }
  },
  "tamarindus_indica": {
    "monsoon": {
      "url": "https://static.inaturalist.org/photos/762547289/large.jpg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/762547289/medium.jpg",
      "photographer": "Lucas Brannen",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/763796016/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/763796016/medium.jpg",
      "photographer": "Srinivas podili",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/759668939/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/759668939/medium.jpg",
      "photographer": "Karan Matalia",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ac/Tamarindus_indica_tree_trunk_leaves_fruit.jpg/960px-Tamarindus_indica_tree_trunk_leaves_fruit.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ac/Tamarindus_indica_tree_trunk_leaves_fruit.jpg/960px-Tamarindus_indica_tree_trunk_leaves_fruit.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "ABHIJEET",
      "license": "CC BY-SA 3.0",
      "source": "Wikimedia Commons"
    },
    "leaves": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b5/Tamarindus_indica%2C_leaves%2C_pod.jpg/960px-Tamarindus_indica%2C_leaves%2C_pod.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b5/Tamarindus_indica%2C_leaves%2C_pod.jpg/960px-Tamarindus_indica%2C_leaves%2C_pod.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Tauʻolunga",
      "license": "CC BY-SA 3.0",
      "source": "Wikimedia Commons"
    },
    "flowers": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/7/77/Tamarindus_indica_flower_in_Hyderabad_W_IMG_8905.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/7/77/Tamarindus_indica_flower_in_Hyderabad_W_IMG_8905.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "J.M.Garg",
      "license": "CC BY 3.0",
      "source": "Wikimedia Commons"
    },
    "fruit": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1d/Tamarindus_Indica_%28Thailand%29.JPG/960px-Tamarindus_Indica_%28Thailand%29.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1d/Tamarindus_Indica_%28Thailand%29.JPG/960px-Tamarindus_Indica_%28Thailand%29.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Jungle Rebel",
      "license": "CC BY-SA 3.0",
      "source": "Wikimedia Commons"
    }
  },
  "azadirachta_indica": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/763422854/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/763422854/medium.jpg",
      "photographer": "Marco Grandis",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/763824053/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/763824053/medium.jpg",
      "photographer": "Aparna Shyam",
      "license": "CC BY",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/756001908/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/756001908/medium.jpg",
      "photographer": "Mini Kalathil",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/8/8e/Bark_of_Azadirechta_indica.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/8/8e/Bark_of_Azadirechta_indica.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "S.K. Gawali",
      "license": "Public domain",
      "source": "Wikimedia Commons"
    },
    "leaves": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5e/Leaf_of_neem.jpg/960px-Leaf_of_neem.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5e/Leaf_of_neem.jpg/960px-Leaf_of_neem.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Tanu842011",
      "license": "CC BY-SA 3.0",
      "source": "Wikimedia Commons"
    },
    "flowers": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e3/Neem_flower_%285481423385%29.jpg/960px-Neem_flower_%285481423385%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e3/Neem_flower_%285481423385%29.jpg/960px-Neem_flower_%285481423385%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Ton Rulkens from Mozambique",
      "license": "CC BY-SA 2.0",
      "source": "Wikimedia Commons"
    },
    "fruit": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/a/a2/Neem_tree_seeds.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/a/a2/Neem_tree_seeds.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "Qniemiec",
      "license": "CC BY-SA 3.0",
      "source": "Wikimedia Commons"
    }
  },
  "senegalia_catechu": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/732330906/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/732330906/medium.jpg",
      "photographer": "Om prakash",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://static.inaturalist.org/photos/690869073/large.jpg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/690869073/medium.jpg",
      "photographer": "Subash Devkota",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://static.inaturalist.org/photos/672632506/large.jpg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/672632506/medium.jpg",
      "photographer": "Pushkar Gaikwad",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/a/a4/Acacia_catechu_-_K%C3%B6hler%E2%80%93s_Medizinal-Pflanzen-003.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/a/a4/Acacia_catechu_-_K%C3%B6hler%E2%80%93s_Medizinal-Pflanzen-003.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "Franz Eugen Köhler, Köhler's Medizinal-Pflanzen",
      "license": "Public domain",
      "source": "Wikimedia Commons"
    },
    "leaves": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/c/c9/Khair_%28Acacia_catechu%29_leaves_%26_flowers_at_Hyderabad%2C_AP_W_IMG_7262.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/c/c9/Khair_%28Acacia_catechu%29_leaves_%26_flowers_at_Hyderabad%2C_AP_W_IMG_7262.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "J.M.Garg",
      "license": "CC BY-SA 3.0",
      "source": "Wikimedia Commons"
    },
    "flowers": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/e/ea/Khair_%28Acacia_catechu%29_flowers_at_Hyderabad%2C_AP_W_IMG_7261.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/e/ea/Khair_%28Acacia_catechu%29_flowers_at_Hyderabad%2C_AP_W_IMG_7261.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "J.M.Garg",
      "license": "CC BY-SA 3.0",
      "source": "Wikimedia Commons"
    },
    "fruit": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e7/Acacia_catechu_TSV_2240.JPG/960px-Acacia_catechu_TSV_2240.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e7/Acacia_catechu_TSV_2240.JPG/960px-Acacia_catechu_TSV_2240.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Btcpg",
      "license": "CC BY-SA 3.0",
      "source": "Wikimedia Commons"
    }
  },
  "grewia_tiliifolia": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/742149730/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/742149730/medium.jpg",
      "photographer": "subhachoudary",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/604723500/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/604723500/medium.jpg",
      "photographer": "Ravuri Krishna Chaitanya",
      "license": "CC BY",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://static.inaturalist.org/photos/761137615/large.jpg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/761137615/medium.jpg",
      "photographer": "Megha Gupta",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/b/b5/Grewia_tiliaefolia_flowers_%26_leaves_in_Hyderabad_W_IMG_9422.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/b/b5/Grewia_tiliaefolia_flowers_%26_leaves_in_Hyderabad_W_IMG_9422.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "J.M.Garg",
      "license": "CC BY 3.0",
      "source": "Wikimedia Commons"
    },
    "leaves": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/a/a1/Grewia_tiliaefolia_flruits_%26_leaves_in_Hyderabad_W_IMG_9426.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/a/a1/Grewia_tiliaefolia_flruits_%26_leaves_in_Hyderabad_W_IMG_9426.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "J.M.Garg",
      "license": "CC BY 3.0",
      "source": "Wikimedia Commons"
    },
    "flowers": {
      "url": "https://upload.wikimedia.org/wikipedia/commons/d/d5/Grewia_tiliaefolia_flowers_%26_leaves_in_Hyderabad_W2_IMG_9422.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/d/d5/Grewia_tiliaefolia_flowers_%26_leaves_in_Hyderabad_W2_IMG_9422.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "J.M.Garg",
      "license": "CC BY 3.0",
      "source": "Wikimedia Commons"
    },
    "fruit": {
      "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d7/Grewia_leptopetala-2-bsi-yercaud-salem-India.JPG/960px-Grewia_leptopetala-2-bsi-yercaud-salem-India.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d7/Grewia_leptopetala-2-bsi-yercaud-salem-India.JPG/960px-Grewia_leptopetala-2-bsi-yercaud-salem-India.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      "photographer": "Yercaud-elango",
      "license": "CC BY-SA 4.0",
      "source": "Wikimedia Commons"
    }
  },
  "albizia_odoratissima": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/422285085/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/422285085/medium.jpeg",
      "photographer": "Aruna Gamuz",
      "license": "CC0",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/215169343/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/215169343/medium.jpeg",
      "photographer": "Wangworn Sankamethawee",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://static.inaturalist.org/photos/372492856/large.jpeg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/372492856/medium.jpeg",
      "photographer": "Nagarjun uttur",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/516057114/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/516057114/medium.jpg",
      "photographer": "Khant Ye Yint ( Lord Khanevyr ov Mandralyx)",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/512774134/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/512774134/medium.jpg",
      "photographer": "Pubudini Jayakody",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "flowers": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/622092958/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/622092958/medium.jpg",
      "photographer": "Jugal Patel",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/458985315/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/458985315/medium.jpg",
      "photographer": "SONU KUMAR",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    }
  },
  "terminalia_chebula": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/236757944/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/236757944/medium.jpg",
      "photographer": "Dinesh Valke",
      "license": "CC BY-SA",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/260470540/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/260470540/medium.jpeg",
      "photographer": "Radha Veach",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://static.inaturalist.org/photos/646198747/large.jpg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/646198747/medium.jpg",
      "photographer": "Aniruddha Joshi",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://static.inaturalist.org/photos/274124987/large.jpg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/274124987/medium.jpg",
      "photographer": "Aom Khuanphirom",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/454668917/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/454668917/medium.jpeg",
      "photographer": "Abhishek Timothy Gopal",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "flowers": {
      "url": "https://static.inaturalist.org/photos/161892096/large.jpeg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/161892096/medium.jpeg",
      "photographer": "Nuwan Chathuranga",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/689536614/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/689536614/medium.jpg",
      "photographer": "pri_ya",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    }
  },
  "albizia_lebbeck": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/37650934/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/37650934/medium.jpg",
      "photographer": "LauraReginaAC",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/658334882/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/658334882/medium.jpg",
      "photographer": "J. Richard Abbott",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://static.inaturalist.org/photos/455057046/large.jpeg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/455057046/medium.jpeg",
      "photographer": "shiaokao",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://static.inaturalist.org/photos/37991799/large.jpeg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/37991799/medium.jpeg",
      "photographer": "Victor Manuel Arano Sierra",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/115143301/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/115143301/medium.jpg",
      "photographer": "allenhuang",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "flowers": {
      "url": "https://static.inaturalist.org/photos/50016735/large.jpg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/50016735/medium.jpg",
      "photographer": "comenius",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/275980067/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/275980067/medium.jpeg",
      "photographer": "CORDENOS Thierry",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    }
  },
  "hardwickia_binata": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/745157561/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/745157561/medium.jpg",
      "photographer": "Denzil Britto",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/719022765/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/719022765/medium.jpg",
      "photographer": "Ravuri Krishna Chaitanya",
      "license": "CC BY",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/553121617/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/553121617/medium.jpg",
      "photographer": "Swarochi Tathagath",
      "license": "CC BY",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/58474695/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/58474695/medium.jpg",
      "photographer": "Mittal Gala",
      "license": "CC BY",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/263519852/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/263519852/medium.jpeg",
      "photographer": "Shiwalee Samant",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "flowers": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/597124481/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/597124481/medium.jpg",
      "photographer": "Vikas D Prasad",
      "license": "CC BY-SA",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/510108726/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/510108726/medium.jpg",
      "photographer": "maxncharlie",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    }
  },
  "albizia_procera": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/252108116/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/252108116/medium.jpeg",
      "photographer": "ritirene",
      "license": "CC BY",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/702672135/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/702672135/medium.jpg",
      "photographer": "Noopur🍀",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/651652801/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/651652801/medium.jpg",
      "photographer": "gborealis",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/696317710/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/696317710/medium.jpg",
      "photographer": "Cane and Camera",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/712488919/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/712488919/medium.jpg",
      "photographer": "Noopur🍀",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "flowers": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/700743600/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/700743600/medium.jpg",
      "photographer": "Noopur🍀",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/304091651/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/304091651/medium.jpeg",
      "photographer": "ming110",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    }
  },
  "dalbergia_sissoo": {
    "monsoon": {
      "url": "https://static.inaturalist.org/photos/455016657/large.jpeg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/455016657/medium.jpeg",
      "photographer": "shiaokao",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/386344307/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/386344307/medium.jpeg",
      "photographer": "Azan Khan",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/304502924/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/304502924/medium.jpg",
      "photographer": "Vivek Patel",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/569394852/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/569394852/medium.jpg",
      "photographer": "zainabmusa_hassan2000",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://static.inaturalist.org/photos/691887121/large.jpg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/691887121/medium.jpg",
      "photographer": "Sahil - Abu Birder 🦩",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "flowers": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/693998461/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/693998461/medium.jpg",
      "photographer": "saurabhchandra1000",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/620847971/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/620847971/medium.jpg",
      "photographer": "Aadi Kulkarni",
      "license": "CC BY",
      "source": "iNaturalist"
    }
  },
  "desmodium_oojeinense": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/444027603/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/444027603/medium.jpeg",
      "photographer": "Kobita Dass Kolli",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/101477996/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/101477996/medium.jpeg",
      "photographer": "Shiwalee Samant",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/172022547/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/172022547/medium.jpeg",
      "photographer": "Shiwalee Samant",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/62737965/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/62737965/medium.jpeg",
      "photographer": "Sushant More",
      "license": "CC0",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/622394035/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/622394035/medium.jpg",
      "photographer": "Noopur🍀",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "flowers": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/248248616/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/248248616/medium.jpeg",
      "photographer": "Radha Veach",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/624619840/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/624619840/medium.jpg",
      "photographer": "Om prakash",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    }
  },
  "dalbergia_paniculata": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/156070848/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/156070848/medium.jpeg",
      "photographer": "shivaprakash",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/156070848/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/156070848/medium.jpeg",
      "photographer": "shivaprakash",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/156070848/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/156070848/medium.jpeg",
      "photographer": "shivaprakash",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/156070848/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/156070848/medium.jpeg",
      "photographer": "shivaprakash",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/156070848/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/156070848/medium.jpeg",
      "photographer": "shivaprakash",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "flowers": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/156070848/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/156070848/medium.jpeg",
      "photographer": "shivaprakash",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/156070848/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/156070848/medium.jpeg",
      "photographer": "shivaprakash",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    }
  },
  "garuga_pinnata": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/719021821/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/719021821/medium.jpg",
      "photographer": "Ravuri Krishna Chaitanya",
      "license": "CC BY",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/489208381/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/489208381/medium.jpeg",
      "photographer": "Jugal Patel",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/250790630/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/250790630/medium.jpeg",
      "photographer": "Radha Veach",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/250789000/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/250789000/medium.jpeg",
      "photographer": "Radha Veach",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/250792544/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/250792544/medium.jpeg",
      "photographer": "Radha Veach",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "flowers": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/102519774/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/102519774/medium.jpeg",
      "photographer": "Prashanth",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/117594278/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/117594278/medium.jpg",
      "photographer": "Dinesh Valke",
      "license": "CC BY-SA",
      "source": "iNaturalist"
    }
  },
  "bridelia_retusa": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/487436319/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/487436319/medium.jpg",
      "photographer": "Dinesh Valke",
      "license": "CC BY-SA",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://static.inaturalist.org/photos/333559927/large.jpeg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/333559927/medium.jpeg",
      "photographer": "abiproject",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/729527667/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/729527667/medium.jpg",
      "photographer": "SONU KUMAR",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/729647954/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/729647954/medium.jpg",
      "photographer": "Noopur🍀",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/731262325/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/731262325/medium.jpg",
      "photographer": "Cane and Camera",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "flowers": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/707673623/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/707673623/medium.jpg",
      "photographer": "Vinayak Patil",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/471591763/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/471591763/medium.jpeg",
      "photographer": "SONU KUMAR",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    }
  },
  "gardenia_resinifera": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/248668134/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/248668134/medium.jpeg",
      "photographer": "Radha Veach",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/208943194/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/208943194/medium.jpeg",
      "photographer": "Pravin Kawale",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/132519949/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/132519949/medium.jpg",
      "photographer": "Dinesh Valke",
      "license": "CC BY-SA",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/248644391/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/248644391/medium.jpeg",
      "photographer": "Radha Veach",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/248665724/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/248665724/medium.jpeg",
      "photographer": "Radha Veach",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "flowers": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/54308551/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/54308551/medium.jpeg",
      "photographer": "Siddarth Machado",
      "license": "CC BY",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/553052892/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/553052892/medium.jpg",
      "photographer": "Vikas D Prasad",
      "license": "CC BY-SA",
      "source": "iNaturalist"
    }
  },
  "ziziphus_mauritiana": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/114183430/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/114183430/medium.jpeg",
      "photographer": "Dr Anh Galat-Luong",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/29807552/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/29807552/medium.jpg",
      "photographer": "aswad andriyanto",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://static.inaturalist.org/photos/13756608/large.jpg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/13756608/medium.jpg",
      "photographer": "Samuel Brinker",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/298969707/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/298969707/medium.jpg",
      "photographer": "Melwallingford",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/272154773/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/272154773/medium.jpeg",
      "photographer": "Sindy Monserrat Cortes Echeagaray",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "flowers": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/43701417/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/43701417/medium.jpeg",
      "photographer": "Naufal Urfi Dhiya'ulhaq",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/328873941/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/328873941/medium.jpeg",
      "photographer": "Sindy Monserrat Cortes Echeagaray",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    }
  },
  "gardenia_latifolia": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/153522377/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/153522377/medium.jpg",
      "photographer": "Dinesh Valke",
      "license": "CC BY-SA",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/137188011/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/137188011/medium.jpg",
      "photographer": "KANS",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/524923737/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/524923737/medium.jpg",
      "photographer": "Samarth Jain",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://static.inaturalist.org/photos/550781516/large.jpg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/550781516/medium.jpg",
      "photographer": "Muddam Vijay Dixit Reddy",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/710171893/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/710171893/medium.jpg",
      "photographer": "Ravuri Krishna Chaitanya",
      "license": "CC BY",
      "source": "iNaturalist"
    },
    "flowers": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/483079308/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/483079308/medium.jpeg",
      "photographer": "Kobita Dass Kolli",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/718297118/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/718297118/medium.jpg",
      "photographer": "Sahil Sharma",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    }
  },
  "schrebera_swietenioides": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/248308330/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/248308330/medium.jpeg",
      "photographer": "Radha Veach",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/248305846/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/248305846/medium.jpeg",
      "photographer": "Radha Veach",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/702692841/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/702692841/medium.jpg",
      "photographer": "Noopur🍀",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/640168674/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/640168674/medium.jpg",
      "photographer": "Om prakash",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/515609411/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/515609411/medium.jpg",
      "photographer": "SONU KUMAR",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "flowers": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/596475580/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/596475580/medium.jpg",
      "photographer": "Vikas D Prasad",
      "license": "CC BY-SA",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/546161885/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/546161885/medium.jpg",
      "photographer": "SONU KUMAR",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    }
  },
  "flacourtia_indica": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/12053487/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/12053487/medium.jpeg",
      "photographer": "Anderson Mesa C",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/54359157/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/54359157/medium.jpeg",
      "photographer": "Douglas Goldman",
      "license": "CC BY-SA",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/516761345/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/516761345/medium.jpg",
      "photographer": "Rob Keeney",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/266152532/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/266152532/medium.jpeg",
      "photographer": "Athena Philips",
      "license": "CC BY",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/35080800/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/35080800/medium.jpeg",
      "photographer": "Alan R. Franck",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "flowers": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/303806411/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/303806411/medium.jpg",
      "photographer": "Bart Wursten",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/499237690/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/499237690/medium.jpeg",
      "photographer": "Emmanuel GIFFARD",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    }
  },
  "strychnos_nux_vomica": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/273995796/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/273995796/medium.jpg",
      "photographer": "lanlin_lollipop",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/47765910/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/47765910/medium.jpeg",
      "photographer": "Siddarth Machado",
      "license": "CC BY",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/67888190/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/67888190/medium.jpg",
      "photographer": "berkovec",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/58574795/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/58574795/medium.jpg",
      "photographer": "Shiwalee Samant",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/715417020/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/715417020/medium.jpg",
      "photographer": "Vishwa Wishtohelp",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "flowers": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/617151271/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/617151271/medium.jpg",
      "photographer": "rithika fernandes",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/225663026/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/225663026/medium.jpg",
      "photographer": "shivaprakash",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    }
  },
  "mallotus_philippensis": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/89556389/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/89556389/medium.jpeg",
      "photographer": "Greg Tasney",
      "license": "CC BY-SA",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/54514920/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/54514920/medium.jpg",
      "photographer": "Greg Tasney",
      "license": "CC BY-SA",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/609428501/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/609428501/medium.jpg",
      "photographer": "littlesheri",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/252081531/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/252081531/medium.jpeg",
      "photographer": "Greg Tasney",
      "license": "CC BY-SA",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/249521406/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/249521406/medium.jpeg",
      "photographer": "Radha Veach",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "flowers": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/57117789/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/57117789/medium.jpg",
      "photographer": "Greg Tasney",
      "license": "CC BY-SA",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/62010750/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/62010750/medium.jpeg",
      "photographer": "Greg Tasney",
      "license": "CC BY-SA",
      "source": "iNaturalist"
    }
  },
  "casearia_elliptica": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/250373345/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/250373345/medium.jpeg",
      "photographer": "Radha Veach",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://static.inaturalist.org/photos/284722679/large.jpg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/284722679/medium.jpg",
      "photographer": "Vinod Shankar",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/511852004/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/511852004/medium.jpg",
      "photographer": "Aruna Gamuz",
      "license": "CC0",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/54308033/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/54308033/medium.jpeg",
      "photographer": "Siddarth Machado",
      "license": "CC BY",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/250375663/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/250375663/medium.jpeg",
      "photographer": "Radha Veach",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "flowers": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/489623338/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/489623338/medium.jpeg",
      "photographer": "Sohini Bhattacharyya",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/81163108/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/81163108/medium.jpeg",
      "photographer": "Aditya Gadkari",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    }
  },
  "miliusa_tomentosa": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/77418684/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/77418684/medium.jpeg",
      "photographer": "Haneesh K M",
      "license": "CC0",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/250130210/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/250130210/medium.jpeg",
      "photographer": "Radha Veach",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/700856167/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/700856167/medium.jpg",
      "photographer": "SONU KUMAR",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/475938818/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/475938818/medium.jpg",
      "photographer": "SONU KUMAR",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/125122716/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/125122716/medium.jpg",
      "photographer": "Dinesh Valke",
      "license": "CC BY-SA",
      "source": "iNaturalist"
    },
    "flowers": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/528741393/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/528741393/medium.jpg",
      "photographer": "Pradip Krishen",
      "license": "CC0",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://static.inaturalist.org/photos/444740716/large.png",
      "thumbnailUrl": "https://static.inaturalist.org/photos/444740716/medium.png",
      "photographer": "Jehu Pandian Nadar",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    }
  },
  "ficus_virens": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/161904696/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/161904696/medium.jpeg",
      "photographer": "Shiwalee Samant",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/247932627/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/247932627/medium.jpeg",
      "photographer": "Radha Veach",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/164985486/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/164985486/medium.jpg",
      "photographer": "taston",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/716045343/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/716045343/medium.jpg",
      "photographer": "Noopur🍀",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/246302152/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/246302152/medium.jpg",
      "photographer": "andrewfull",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "flowers": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/311716307/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/311716307/medium.jpg",
      "photographer": "C. Peterson",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/266123879/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/266123879/medium.jpg",
      "photographer": "EcoProf",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    }
  },
  "cochlospermum_religiosum": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/90595166/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/90595166/medium.jpeg",
      "photographer": "Rujuta Vinod",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/257287708/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/257287708/medium.jpeg",
      "photographer": "shivaprakash",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://static.inaturalist.org/photos/257414630/large.jpg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/257414630/medium.jpg",
      "photographer": "Vinod Shankar",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/181079330/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/181079330/medium.jpg",
      "photographer": "Arun N",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/326853487/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/326853487/medium.jpeg",
      "photographer": "Rujuta Vinod",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "flowers": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/612697222/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/612697222/medium.jpg",
      "photographer": "Rujuta Vinod",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://static.inaturalist.org/photos/499863010/large.jpeg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/499863010/medium.jpeg",
      "photographer": "Kirubakaran Valyapathi",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    }
  },
  "limonia_acidissima": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/689160176/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/689160176/medium.jpg",
      "photographer": "saskya",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/630725483/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/630725483/medium.jpg",
      "photographer": "Fadillatul Fatkhiyah",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/479281607/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/479281607/medium.jpeg",
      "photographer": "Денис",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/261981819/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/261981819/medium.jpeg",
      "photographer": "akula",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/42231257/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/42231257/medium.jpeg",
      "photographer": "Firos AK",
      "license": "CC BY",
      "source": "iNaturalist"
    },
    "flowers": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/601213775/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/601213775/medium.jpg",
      "photographer": "Bipasha David",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/568906522/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/568906522/medium.jpg",
      "photographer": "Christopher Guna",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    }
  },
  "strychnos_potatorum": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/512751688/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/512751688/medium.jpg",
      "photographer": "Aruna Gamuz",
      "license": "CC0",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/229093730/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/229093730/medium.jpg",
      "photographer": "Bart Wursten",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/178565215/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/178565215/medium.jpg",
      "photographer": "Grant Reed",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/422871826/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/422871826/medium.jpeg",
      "photographer": "Ehren",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/422544485/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/422544485/medium.jpg",
      "photographer": "Bart Wursten",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "flowers": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/347105604/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/347105604/medium.jpeg",
      "photographer": "Charles Hopkins",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/158771424/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/158771424/medium.jpg",
      "photographer": "Troos van der Merwe",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    }
  },
  "vachellia_leucophloea": {
    "monsoon": {
      "url": "https://static.inaturalist.org/photos/1888755/large.jpg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/1888755/medium.jpg",
      "photographer": "Chandan Pandey",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://static.inaturalist.org/photos/1888756/large.jpg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/1888756/medium.jpg",
      "photographer": "Chandan Pandey",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://static.inaturalist.org/photos/1888757/large.jpg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/1888757/medium.jpg",
      "photographer": "Chandan Pandey",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://static.inaturalist.org/photos/1888758/large.jpg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/1888758/medium.jpg",
      "photographer": "Chandan Pandey",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://static.inaturalist.org/photos/1888759/large.jpg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/1888759/medium.jpg",
      "photographer": "Chandan Pandey",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "flowers": {
      "url": "https://static.inaturalist.org/photos/425861995/large.jpeg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/425861995/medium.jpeg",
      "photographer": "Nic Swinton",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://static.inaturalist.org/photos/425862024/large.jpeg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/425862024/medium.jpeg",
      "photographer": "Nic Swinton",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    }
  },
  "gmelina_arborea": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/714245217/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/714245217/medium.jpg",
      "photographer": "Om prakash",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/181578759/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/181578759/medium.jpeg",
      "photographer": "iles-ecologiques",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/131863317/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/131863317/medium.jpeg",
      "photographer": "Rishi Valley Biodiversity",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/131863449/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/131863449/medium.jpeg",
      "photographer": "Rishi Valley Biodiversity",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/131863451/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/131863451/medium.jpeg",
      "photographer": "Rishi Valley Biodiversity",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "flowers": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/131863457/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/131863457/medium.jpeg",
      "photographer": "Rishi Valley Biodiversity",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/131863462/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/131863462/medium.jpeg",
      "photographer": "Rishi Valley Biodiversity",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    }
  },
  "diospyros_montana": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/498715486/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/498715486/medium.jpeg",
      "photographer": "Vikas D Prasad",
      "license": "CC BY-SA",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/498715550/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/498715550/medium.jpeg",
      "photographer": "Vikas D Prasad",
      "license": "CC BY-SA",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/498715562/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/498715562/medium.jpeg",
      "photographer": "Vikas D Prasad",
      "license": "CC BY-SA",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/498715605/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/498715605/medium.jpeg",
      "photographer": "Vikas D Prasad",
      "license": "CC BY-SA",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/498715654/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/498715654/medium.jpeg",
      "photographer": "Vikas D Prasad",
      "license": "CC BY-SA",
      "source": "iNaturalist"
    },
    "flowers": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/498715715/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/498715715/medium.jpeg",
      "photographer": "Vikas D Prasad",
      "license": "CC BY-SA",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/498715767/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/498715767/medium.jpeg",
      "photographer": "Vikas D Prasad",
      "license": "CC BY-SA",
      "source": "iNaturalist"
    }
  },
  "kydia_calycina": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/327343884/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/327343884/medium.jpeg",
      "photographer": "Rujuta Vinod",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/338793262/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/338793262/medium.jpeg",
      "photographer": "Aditya Satish",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/327344001/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/327344001/medium.jpeg",
      "photographer": "Rujuta Vinod",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/694459031/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/694459031/medium.jpg",
      "photographer": "Devendra Bhardwaj",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/131923209/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/131923209/medium.jpg",
      "photographer": "Dinesh Valke",
      "license": "CC BY-SA",
      "source": "iNaturalist"
    },
    "flowers": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/131923217/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/131923217/medium.jpg",
      "photographer": "Dinesh Valke",
      "license": "CC BY-SA",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/131923220/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/131923220/medium.jpg",
      "photographer": "Dinesh Valke",
      "license": "CC BY-SA",
      "source": "iNaturalist"
    }
  },
  "pongamia_pinnata": {
    "monsoon": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/67898007/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/67898007/medium.jpeg",
      "photographer": "Chen Shu",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "winter": {
      "url": "https://static.inaturalist.org/photos/372433841/large.jpeg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/372433841/medium.jpeg",
      "photographer": "Ýour loved Art Piece",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "summer": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/185793425/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/185793425/medium.jpg",
      "photographer": "Karthik",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "trunk": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/185793439/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/185793439/medium.jpg",
      "photographer": "Karthik",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "leaves": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/185793433/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/185793433/medium.jpg",
      "photographer": "Karthik",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "flowers": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/630899273/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/630899273/medium.jpg",
      "photographer": "abhilare",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    },
    "fruit": {
      "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/129901655/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/129901655/medium.jpg",
      "photographer": "ehstachowiak",
      "license": "CC BY-NC",
      "source": "iNaturalist"
    }
  },
  ...VIDARBHA_NEW_TREE_VISUALS
};
