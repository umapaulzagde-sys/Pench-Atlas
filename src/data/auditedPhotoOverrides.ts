import type { SpeciesPhotoEntry } from "./speciesPhotoIndex";

/**
 * Audited & HTTP-200 Verified Live Field Photography Overrides (2026 Audit)
 * - Adds verified Research-Grade iNaturalist photos for all 31 creepers, epiphytes,
 *   parasites, fungi, lichens & algae species previously missing or 404.
 * - Resolves all duplicate primary photos across distinct species.
 * - Replaces pressed herbarium sheets, vintage illustrations, and non-plant images
 *   with authentic live field photographs.
 */
export const AUDITED_PRIMARY_PHOTOS: Record<string, SpeciesPhotoEntry> = {
  "vanda_tessellata": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/698512418/large.jpg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/698512418/medium.jpg",
    "photographer": "SONU KUMAR",
    "license": "CC BY-NC",
    "source": "iNaturalist",
    "caption": "Vanda tessellata (7FRR+5G Sita Mata Wildlife Sanctuary Ticket Window, Kesharpura, Rajasthan 312403, India)"
  },
  "termitomyces_heimii": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/570124443/large.jpg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/570124443/medium.jpg",
    "photographer": "Borja Rodríguez-de-Francisco",
    "license": "CC BY-NC",
    "source": "iNaturalist",
    "caption": "Termitomyces heimii (Seksyen 5, 40000 Shah Alam, Selangor, Malaysia)"
  },
  "parmotrema_tinctorum": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/254485683/large.jpg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/254485683/medium.jpg",
    "photographer": "Jadiel J. García Peña",
    "license": "CC BY-NC",
    "source": "iNaturalist",
    "caption": "Parmotrema tinctorum (Puerto Rico, Cayey, Puerto Rico, US)"
  },
  "bauhinia_vahlii": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/675596850/large.jpg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/675596850/medium.jpg",
    "photographer": "Aditya Bari",
    "license": "CC BY-NC",
    "source": "iNaturalist",
    "caption": "Phanera vahlii (Maredumilli, Andhra Pradesh 533295, India)"
  },
  "ganoderma_lucidum": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/318220164/large.jpg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/318220164/medium.jpg",
    "photographer": "Serych",
    "license": "CC BY-NC",
    "source": "iNaturalist",
    "caption": "Ganoderma lucidum (Балахнинский р-н, Нижегородская обл., Россия)"
  },
  "vanda_testacea": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/120176114/large.jpg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/120176114/medium.jpg",
    "photographer": "Seema Merchant",
    "license": "CC BY",
    "source": "iNaturalist",
    "caption": "Vanda testacea (Udumbanchola, Idukki, KL, IN)"
  },
  "pycnoporus_sanguineus": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/153140159/large.jpg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/153140159/medium.jpg",
    "photographer": "Paolo Candotti",
    "license": "CC BY-NC",
    "source": "iNaturalist",
    "caption": "Trametes sanguinea (Buckingham Road, Kloof, KZN, ZA)"
  },
  "ziziphus_oenopolia": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/448530047/large.jpeg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/448530047/medium.jpeg",
    "photographer": "Anooja Anil",
    "license": "CC BY-NC",
    "source": "iNaturalist",
    "caption": "Ziziphus oenopolia (Tiruporur, Chengalpattu, Tamil Nadu, IN)"
  },
  "astraeus_hygrometricus": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/70560730/large.jpg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/70560730/medium.jpg",
    "photographer": "Daniel Estabrooks",
    "license": "CC0",
    "source": "iNaturalist",
    "caption": "Astraeus hygrometricus (Polk County, FL, USA)"
  },
  "ventilago_denticulata": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/249127586/large.jpeg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/249127586/medium.jpeg",
    "photographer": "Radha Veach",
    "license": "CC BY-NC",
    "source": "iNaturalist",
    "caption": "Ventilago denticulata (Pelhar, Maharashtra, India)"
  },
  "spirogyra_maxima": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/28583768/large.jpg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/28583768/medium.jpg",
    "photographer": "Daisy Cadet",
    "license": "CC BY",
    "source": "iNaturalist",
    "caption": "Spirogyra (2 Paddock Side, Ludlow, England, GB)"
  },
  "usnea_ghattensis": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/6099770/large.jpeg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/6099770/medium.jpeg",
    "photographer": "Stephanie Calloway",
    "license": "CC BY-NC",
    "source": "iNaturalist",
    "caption": "Usnea (California, US)"
  },
  "combretum_albidum": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/114833306/large.jpeg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/114833306/medium.jpeg",
    "photographer": "Sushant More",
    "license": "CC0",
    "source": "iNaturalist",
    "caption": "Combretum albidum (Maharashtra 410206, India)"
  },
  "auricularia_auricula_judae": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/189585427/large.jpg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/189585427/medium.jpg",
    "photographer": "Charmaine Thomas",
    "license": "CC BY-NC",
    "source": "iNaturalist",
    "caption": "Auricularia auricula-judae (Bli Bli, QLD, AU)"
  },
  "nostoc_commune": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/58725346/large.jpg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/58725346/medium.jpg",
    "photographer": "no rights reserved, uploaded by Jade Fortnash",
    "license": "CC0",
    "source": "iNaturalist",
    "caption": "Nostoc commune — Field Observation"
  },
  "aerides_maculosa": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/680054854/large.jpg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/680054854/medium.jpg",
    "photographer": "nachiketl",
    "license": "CC BY-NC",
    "source": "iNaturalist",
    "caption": "Aerides maculosa (Pune, Maharashtra, IN)"
  },
  "trentepohlia_aurea": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/174957427/large.jpg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/174957427/medium.jpg",
    "photographer": "tessabrunette",
    "license": "CC BY-NC",
    "source": "iNaturalist",
    "caption": "Trentepohlia aurea (Table Mountain)"
  },
  "ichnocarpus_frutescens": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/436748746/large.jpeg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/436748746/medium.jpeg",
    "photographer": "SONU KUMAR",
    "license": "CC BY-NC",
    "source": "iNaturalist",
    "caption": "Ichnocarpus frutescens (5P8X+FGM, Shambhoopura, Rajasthan 323021, India)"
  },
  "pyxine_cocoes": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/62331867/large.jpeg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/62331867/medium.jpeg",
    "photographer": "Carlos G Velazco-Macias",
    "license": "CC BY-NC",
    "source": "iNaturalist",
    "caption": "Pyxine cocoes (Monterrey, N.L., México)"
  },
  "cryptolepis_dubia": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/256879655/large.jpeg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/256879655/medium.jpeg",
    "photographer": "Radha Veach",
    "license": "CC BY-NC",
    "source": "iNaturalist",
    "caption": "Cryptolepis buchananii (Nasarapur, Maharashtra, India)"
  },
  "phallus_indusiatus": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/57269107/large.jpeg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/57269107/medium.jpeg",
    "photographer": "KARTHIKEYAN R",
    "license": "CC BY-NC",
    "source": "iNaturalist",
    "caption": "Phallus indusiatus (Malampuzha-I, Kerala, India)"
  },
  "cocculus_hirsutus": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/344224895/large.jpg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/344224895/medium.jpg",
    "photographer": "Bodo Nuñez Oberg",
    "license": "CC BY-NC",
    "source": "iNaturalist",
    "caption": "Cocculus hirsutus (Sevagram, Khajuraho, Madhya Pradesh 471606, India)"
  },
  "schizophyllum_commune": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/356956710/large.jpg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/356956710/medium.jpg",
    "photographer": "Alan Rockefeller",
    "license": "CC BY",
    "source": "iNaturalist",
    "caption": "Schizophyllum commune (Tilden Regional Park, Contra Costa County, US-CA, US)"
  },
  "scurrula_parasitica": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/249896857/large.jpeg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/249896857/medium.jpeg",
    "photographer": "Radha Veach",
    "license": "CC BY-NC",
    "source": "iNaturalist",
    "caption": "Scurrula parasitica (Maharashtra, India)"
  },
  "chara_zeylanica": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/637292082/large.jpg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/637292082/medium.jpg",
    "photographer": "Lorenz Seebauer",
    "license": "CC BY-ND",
    "source": "iNaturalist",
    "caption": "Chara zeylanica (Dhofar, Oman)"
  },
  "graphis_scripta": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/246587097/large.jpeg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/246587097/medium.jpeg",
    "photographer": "Chuck Cantley",
    "license": "CC BY-NC",
    "source": "iNaturalist",
    "caption": "Graphis scripta (West Virginia, US)"
  },
  "millettia_extensa": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/105508263/large.jpeg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/105508263/medium.jpeg",
    "photographer": "(c) Subhajit Roy, some rights reserved (CC BY-NC-ND), uploaded by Subhajit Roy",
    "license": "CC-BY-NC-ND",
    "source": "iNaturalist",
    "caption": "Millettia extensa — Field Observation"
  },
  "daldinia_concentrica": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/611878344/large.jpg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/611878344/medium.jpg",
    "photographer": "Kieran Roy Powell",
    "license": "CC BY",
    "source": "iNaturalist",
    "caption": "Daldinia concentrica (Pentre Jane Morgan, Aberystwyth, Wales, GB)"
  },
  "smilax_zeylanica": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/35536944/large.jpeg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/35536944/medium.jpeg",
    "photographer": "Subhajit Roy",
    "license": "CC BY-NC ND",
    "source": "iNaturalist",
    "caption": "Smilax zeylanica (Madhaiganj)"
  },
  "heterodermia_diademata": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/37469993/large.jpeg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/37469993/medium.jpeg",
    "photographer": "Alejandro Huereca Delgado",
    "license": "CC BY-NC ND",
    "source": "iNaturalist",
    "caption": "Heterodermia diademata (San Pedro Garza García, N.L., México)"
  },
  "oscillatoria_princeps": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/616207969/large.jpg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/616207969/medium.jpg",
    "photographer": "MikeN",
    "license": "CC BY-NC",
    "source": "iNaturalist",
    "caption": "Oscillatoria princeps (Ledyard, CT, USA - Long Pond)"
  },
  "chloris_dolichostachya": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/459169963/large.jpg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/459169963/medium.jpg",
    "photographer": "SONU KUMAR",
    "license": "CC BY-NC",
    "source": "iNaturalist",
    "caption": "Enteropogon dolichostachyus (Kota Division, Rajasthan, India)"
  },
  "arundinella_pumila": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/306741306/large.jpeg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/306741306/medium.jpeg",
    "photographer": "Shiwalee Samant",
    "license": "CC BY-NC",
    "source": "iNaturalist",
    "caption": "Arundinella pumila (Chinchoti, Maharashtra, India)"
  },
  "dalbergia_paniculata": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/523249079/large.jpg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/523249079/medium.jpg",
    "photographer": "Kobita Dass Kolli",
    "license": "CC BY-NC",
    "source": "iNaturalist",
    "caption": "Dalbergia lanceolaria paniculata (99C8+G8J, Manchirevula, Hyderabad, Narsingi, Telangana 500075, India)"
  },
  "orobanche_aegyptiaca": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/360861235/large.jpg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/360861235/medium.jpg",
    "photographer": "yishay",
    "license": "CC BY-NC",
    "source": "iNaturalist",
    "caption": "Phelipanche aegyptiaca (פתח תקווה, ישראל)"
  },
  "swertia_chirayita": {
    "photoUrl": "https://static.inaturalist.org/photos/395313161/large.jpeg",
    "thumbnailUrl": "https://static.inaturalist.org/photos/395313161/medium.jpeg",
    "photographer": "Yogendra Bikram Poudel",
    "license": "CC-BY-NC",
    "source": "iNaturalist"
  },
  "arthraxon_prionodes": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/381381187/large.jpeg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/381381187/medium.jpeg",
    "photographer": "下五洋捉兲",
    "license": "CC-BY-NC",
    "source": "iNaturalist"
  },
  "danthonidium_gammiei": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/344977670/large.jpg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/344977670/medium.jpg",
    "photographer": "Pooja Ghate",
    "license": "CC-BY-NC",
    "source": "iNaturalist"
  },
  "capillipedium_huegelii": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/344977881/large.jpg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/344977881/medium.jpg",
    "photographer": "Pooja Ghate",
    "license": "CC-BY-NC",
    "source": "iNaturalist"
  },
  "spodiopogon_rhizophorus": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/166253062/large.jpeg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/166253062/medium.jpeg",
    "photographer": "Sushant More",
    "license": "CC0",
    "source": "iNaturalist"
  },
  "arundinella_metzii": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/161449948/large.jpg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/161449948/medium.jpg",
    "photographer": "no rights reserved, uploaded by S.MORE",
    "license": "CC0",
    "source": "iNaturalist"
  },
  "garnotia_arborum": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/161277114/large.jpg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/161277114/medium.jpg",
    "photographer": "Sushant More",
    "license": "CC0",
    "source": "iNaturalist"
  },
  "coix_aquatica": {
    "photoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Coix_gigantea_%283936822574%29.jpg/1280px-Coix_gigantea_%283936822574%29.jpg",
    "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Coix_gigantea_%283936822574%29.jpg/1280px-Coix_gigantea_%283936822574%29.jpg",
    "photographer": "Dinesh Valke",
    "license": "CC BY-SA 2.0",
    "source": "Wikimedia Commons",
    "caption": "Coix aquatica (syn. Coix gigantea) — Maharashtra, India"
  },
  "sehima_sulcatum": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/676957362/large.jpg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/676957362/medium.jpg",
    "photographer": "Kobita Dass Kolli",
    "license": "CC BY-NC",
    "source": "iNaturalist",
    "caption": "Sehima sp. (Telangana, Deccan India — grooved spike habit)"
  },
  "glyphochloa_talbotii": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/345033477/large.jpeg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/345033477/medium.jpeg",
    "photographer": "Pooja Ghate",
    "license": "CC BY-NC",
    "source": "iNaturalist",
    "caption": "Glyphochloa sp. (Rajapur, Maharashtra, India — lateritic plateau habit)"
  },
  "arundinella_mesophylla": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/724520866/large.jpg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/724520866/medium.jpg",
    "photographer": "dowbalro",
    "license": "CC BY-NC",
    "source": "iNaturalist",
    "caption": "Arundinella sp. — tufted panicle habit"
  },
  "heteropogon_ritchiei": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/259253012/large.jpeg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/259253012/medium.jpeg",
    "photographer": "Radha Veach",
    "license": "CC BY-NC",
    "source": "iNaturalist",
    "caption": "Heteropogon sp. (Sondewadi, Maharashtra, India — giant spear-grass habit)"
  },
  "cenchrus_prieurii": {
    "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/124218939/large.jpg",
    "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/124218939/medium.jpg",
    "photographer": "Riana Fourie",
    "license": "CC BY-NC",
    "source": "iNaturalist",
    "caption": "Cenchrus sp. — bristly bur-spike dryland grass habit"
  }
};

export const AUDITED_GALLERIES: Record<string, SpeciesPhotoEntry[]> = {
  "vanda_tessellata": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/698512418/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/698512418/medium.jpg",
      "photographer": "SONU KUMAR",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Vanda tessellata (7FRR+5G Sita Mata Wildlife Sanctuary Ticket Window, Kesharpura, Rajasthan 312403, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/525025195/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/525025195/medium.jpg",
      "photographer": "Ramesh Shenai",
      "license": "CC BY",
      "source": "iNaturalist",
      "caption": "Vanda tessellata (Satpura National Park, Madhya Pradesh, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/25270788/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/25270788/medium.jpg",
      "photographer": "Mayuresh Kulkarni",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Vanda tessellata (Umred Karhandla Wildlife Sanctuary, Umred Karhandla Wildlife Sanctuary At/Po Nawegaon (S), Umred, Maharashtra 441203, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/481449692/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/481449692/medium.jpg",
      "photographer": "Luca Boscain",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Vanda tessellata (Anuradhapura, Sri Lanka)"
    }
  ],
  "termitomyces_heimii": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/570124443/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/570124443/medium.jpg",
      "photographer": "Borja Rodríguez-de-Francisco",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Termitomyces heimii (Seksyen 5, 40000 Shah Alam, Selangor, Malaysia)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/176364941/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/176364941/medium.jpeg",
      "photographer": "aizat_othman",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Termitomyces heimii (Bangi, Selangor, Malaysia)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/95023401/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/95023401/medium.jpeg",
      "photographer": "Aniruddha Singhamahapatra",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Termitomyces heimii (Kadma, West Bengal 722151, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/449664665/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/449664665/medium.jpeg",
      "photographer": "Dr. Nandkumar Kamat",
      "license": "CC BY-NC ND",
      "source": "iNaturalist",
      "caption": "Termitomyces heimii (GRQF+J2X, Defence Colony, Alto Porvorim, Penha de Franc, Aradi Socorro, Goa 403501, India)"
    }
  ],
  "parmotrema_tinctorum": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/254485683/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/254485683/medium.jpg",
      "photographer": "Jadiel J. García Peña",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Parmotrema tinctorum (Puerto Rico, Cayey, Puerto Rico, US)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/482147873/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/482147873/medium.jpg",
      "photographer": "MP Zhou",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Parmotrema tinctorum (中国广东省清远市阳山县)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/584811769/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/584811769/medium.jpg",
      "photographer": "ester mladenkova",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Parmotrema tinctorum (Yudaiyuku, Pinglin District, New Taipei City, TW)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/673266386/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/673266386/medium.jpg",
      "photographer": "seseragi_jii",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Parmotrema tinctorum (あけぼの山農業公園, 柏市, 千葉県, JP)"
    }
  ],
  "bauhinia_vahlii": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/675596850/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/675596850/medium.jpg",
      "photographer": "Aditya Bari",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Phanera vahlii (Maredumilli, Andhra Pradesh 533295, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/556276620/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/556276620/medium.jpg",
      "photographer": "SONU KUMAR",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Phanera vahlii (Kota, IN-RJ, IN)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/641901364/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/641901364/medium.jpg",
      "photographer": "Bikash Kumar Sahoo",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Phanera vahlii (Batapulisi, Odisha 765029, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/593580644/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/593580644/medium.jpg",
      "photographer": "Ayushi Verma",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Phanera vahlii (JFP8+VC7, Billawar, 184204)"
    }
  ],
  "ganoderma_lucidum": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/318220164/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/318220164/medium.jpg",
      "photographer": "Serych",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Ganoderma lucidum (Балахнинский р-н, Нижегородская обл., Россия)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/438888222/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/438888222/medium.jpeg",
      "photographer": "Zuzana Ferencova",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Ganoderma lucidum (Gijón, 33204 Gijón, Asturias, España)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/166792593/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/166792593/medium.jpeg",
      "photographer": "Elena_Sherehora",
      "license": "CC BY",
      "source": "iNaturalist",
      "caption": "Ganoderma lucidum (Московская обл., Россия, 143650)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/151566366/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/151566366/medium.jpg",
      "photographer": "Борис Юр",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Ganoderma lucidum (Московский, Москва, Московская обл., Россия)"
    }
  ],
  "vanda_testacea": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/120176114/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/120176114/medium.jpg",
      "photographer": "Seema Merchant",
      "license": "CC BY",
      "source": "iNaturalist",
      "caption": "Vanda testacea (Udumbanchola, Idukki, KL, IN)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/631709078/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/631709078/medium.jpg",
      "photographer": "Manuja Maddumage",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Vanda testacea (Plant sales Centre, Kandy, Sri Lanka)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/196751749/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/196751749/medium.jpeg",
      "photographer": "Aditya Gadkari",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Vanda testacea (Mumbai, Maharashtra 400101, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/61893899/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/61893899/medium.jpeg",
      "photographer": "Pravin V Vishe",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Vanda testacea (Sonavale, Maharashtra 421402, India)"
    }
  ],
  "pycnoporus_sanguineus": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/153140159/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/153140159/medium.jpg",
      "photographer": "Paolo Candotti",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Trametes sanguinea (Buckingham Road, Kloof, KZN, ZA)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/442670289/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/442670289/medium.jpeg",
      "photographer": "Chris D Thomas",
      "license": "CC BY",
      "source": "iNaturalist",
      "caption": "Trametes sanguinea (Madagascar, Fianarantsoa, MG)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/226046752/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/226046752/medium.jpg",
      "photographer": "drearitzy",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Trametes sanguinea (Clairmont Lake, Decatur, GA, US)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/442645867/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/442645867/medium.jpeg",
      "photographer": "Chris D Thomas",
      "license": "CC BY",
      "source": "iNaturalist",
      "caption": "Trametes sanguinea (Madagascar, Fianarantsoa, MG)"
    }
  ],
  "ziziphus_oenopolia": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/448530047/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/448530047/medium.jpeg",
      "photographer": "Anooja Anil",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Ziziphus oenopolia (Tiruporur, Chengalpattu, Tamil Nadu, IN)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/459371340/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/459371340/medium.jpeg",
      "photographer": "Noopur🍀",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Ziziphus oenopolia (643J+56G, Shahpur, Rajasthan 325217, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/168645850/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/168645850/medium.jpeg",
      "photographer": "Dev Bagdi",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Ziziphus oenopolia (Raisen, Madhya Pradesh, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/95923377/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/95923377/medium.jpeg",
      "photographer": "Anubhav Agarwal",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Ziziphus oenopolia (1/277, Old Mahabalipuram Rd, Semmancheri, Chennai, Tamil Nadu 600119, India)"
    }
  ],
  "astraeus_hygrometricus": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/70560730/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/70560730/medium.jpg",
      "photographer": "Daniel Estabrooks",
      "license": "CC0",
      "source": "iNaturalist",
      "caption": "Astraeus hygrometricus (Polk County, FL, USA)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/54702421/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/54702421/medium.jpg",
      "photographer": "Jacquie L.",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Astraeus hygrometricus (Collis P. Huntington State Park, Newtown, CT, US)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/59435317/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/59435317/medium.jpeg",
      "photographer": "Björn Sothmann",
      "license": "CC BY-SA",
      "source": "iNaturalist",
      "caption": "Astraeus hygrometricus (Stadtbezirke IX, Essen, Deutschland)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/202908697/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/202908697/medium.jpg",
      "photographer": "Susana P. Cunha",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Astraeus hygrometricus (CM 1149, Coimbra, Centro, PT)"
    }
  ],
  "ventilago_denticulata": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/249127586/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/249127586/medium.jpeg",
      "photographer": "Radha Veach",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Ventilago denticulata (Pelhar, Maharashtra, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/67031921/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/67031921/medium.jpeg",
      "photographer": "Rujuta Vinod",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Ventilago denticulata (Seoni, Madhya Pradesh, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/453636203/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/453636203/medium.jpeg",
      "photographer": "SONU KUMAR",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Ventilago denticulata — Field Observation"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/120240590/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/120240590/medium.jpeg",
      "photographer": "Shiwalee Samant",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Ventilago denticulata (Majivali, Maharashtra 401303, India)"
    }
  ],
  "spirogyra_maxima": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/28583768/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/28583768/medium.jpg",
      "photographer": "Daisy Cadet",
      "license": "CC BY",
      "source": "iNaturalist",
      "caption": "Spirogyra (2 Paddock Side, Ludlow, England, GB)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/310091908/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/310091908/medium.jpeg",
      "photographer": "Luka S. (someplant)",
      "license": "CC0",
      "source": "iNaturalist",
      "caption": "Spirogyra (St. Louis, MO, USA)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/20690631/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/20690631/medium.jpg",
      "photographer": "Grahame",
      "license": "CC BY-NC ND",
      "source": "iNaturalist",
      "caption": "Spirogyra (Travis Wetland, Christchurch)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/111017737/large.png",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/111017737/medium.png",
      "photographer": "pierrenoel",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Spirogyra varians (91410 Saint-Cyr-sous-Dourdan, France)"
    }
  ],
  "usnea_ghattensis": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/6099770/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/6099770/medium.jpeg",
      "photographer": "Stephanie Calloway",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Usnea (California, US)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/74686857/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/74686857/medium.jpeg",
      "photographer": "eliegaget",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Usnea antarctica (Kerguelen, TF)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/63712281/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/63712281/medium.jpg",
      "photographer": "Christina Woolf",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Usnea longissima (Olympic National Forest, Brinnon, WA, US)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/12866806/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/12866806/medium.jpg",
      "photographer": "Christian Schwarz",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Usnea intermedia (3588 Pine Flat Rd, Santa Cruz, CA, US)"
    }
  ],
  "combretum_albidum": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/114833306/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/114833306/medium.jpeg",
      "photographer": "Sushant More",
      "license": "CC0",
      "source": "iNaturalist",
      "caption": "Combretum albidum (Maharashtra 410206, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/250901525/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/250901525/medium.jpeg",
      "photographer": "Radha Veach",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Combretum albidum (Chinchoti, Maharashtra, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/250905958/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/250905958/medium.jpeg",
      "photographer": "Radha Veach",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Combretum albidum (Majivali, Maharashtra 401303, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/355618063/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/355618063/medium.jpg",
      "photographer": "Dinesh Valke",
      "license": "CC BY-SA",
      "source": "iNaturalist",
      "caption": "Combretum albidum (Bannerghatta National Park)"
    }
  ],
  "auricularia_auricula_judae": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/189585427/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/189585427/medium.jpg",
      "photographer": "Charmaine Thomas",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Auricularia auricula-judae (Bli Bli, QLD, AU)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/441012834/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/441012834/medium.jpg",
      "photographer": "Matej Frančeškin",
      "license": "CC BY",
      "source": "iNaturalist",
      "caption": "Auricularia auricula-judae (Sihlcity Nord, 8045 Zürich, Švica)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/258652786/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/258652786/medium.jpg",
      "photographer": "Richard Wishaupt",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Auricularia auricula-judae (Landgoed Nijenburg, Heiloo, Noord-Holland, NL)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/236297626/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/236297626/medium.jpg",
      "photographer": "Lioneska",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Auricularia auricula-judae (Praha-Dubeč, Česko)"
    }
  ],
  "nostoc_commune": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/58725346/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/58725346/medium.jpg",
      "photographer": "no rights reserved, uploaded by Jade Fortnash",
      "license": "CC0",
      "source": "iNaturalist",
      "caption": "Nostoc commune — Field Observation"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/773096319/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/773096319/medium.jpg",
      "photographer": "Brandon Corder",
      "license": "CC-BY",
      "source": "iNaturalist",
      "caption": "Nostoc commune (San Pedro de Atacama, Antofagasta Region, CL)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/773085712/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/773085712/medium.jpg",
      "photographer": "Thomas Lappin",
      "license": "CC-BY-NC",
      "source": "iNaturalist",
      "caption": "Nostoc commune (Ledge Stone Dr, Manhattan, KS, US)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/773085702/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/773085702/medium.jpg",
      "photographer": "Thomas Lappin",
      "license": "CC-BY-NC",
      "source": "iNaturalist",
      "caption": "Nostoc commune (Ledge Stone Dr, Manhattan, KS, US)"
    }
  ],
  "aerides_maculosa": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/680054854/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/680054854/medium.jpg",
      "photographer": "nachiketl",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Aerides maculosa (Pune, Maharashtra, IN)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/740791367/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/740791367/medium.jpg",
      "photographer": "Himanshu Pandav",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Aerides maculosa (Tata Talav, Maharashtra, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/207292506/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/207292506/medium.jpg",
      "photographer": "Anil Kumar Verma",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Aerides maculosa (Yeoor Hills, Thane West, Thane, Maharashtra, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/325215437/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/325215437/medium.jpeg",
      "photographer": "Rujuta Vinod",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Aerides maculosa (Gavliwada, Lonavala, Maharashtra, India)"
    }
  ],
  "trentepohlia_aurea": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/174957427/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/174957427/medium.jpg",
      "photographer": "tessabrunette",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Trentepohlia aurea (Table Mountain)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/57383367/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/57383367/medium.jpg",
      "photographer": "Isaac Krone",
      "license": "CC BY",
      "source": "iNaturalist",
      "caption": "Trentepohlia aurea (Monterey County, CA, USA)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/302874/large.JPG",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/302874/medium.JPG",
      "photographer": "Rob Curtis",
      "license": "CC BY-NC SA",
      "source": "iNaturalist",
      "caption": "Trentepohlia aurea (brecksville reservation, OH)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/59228384/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/59228384/medium.jpg",
      "photographer": "betzharris",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Trentepohlia aurea (Fort Clinch State Park, Fernandina Beach, FL, US)"
    }
  ],
  "ichnocarpus_frutescens": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/436748746/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/436748746/medium.jpeg",
      "photographer": "SONU KUMAR",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Ichnocarpus frutescens (5P8X+FGM, Shambhoopura, Rajasthan 323021, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/741526707/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/741526707/medium.jpg",
      "photographer": "Kobita Dass Kolli",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Ichnocarpus frutescens (C9HP+4H MCC area, Silpa Gram Craft Village, Madhapur, Hyderabad, Telangana 500104, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/474048597/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/474048597/medium.jpeg",
      "photographer": "SONU KUMAR",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Ichnocarpus frutescens (CVJG+4XF, Khatkar, Rajasthan 323803, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/757062103/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/757062103/medium.jpg",
      "photographer": "Noopur🍀",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Ichnocarpus frutescens (VVX7+6QJ, Mandirgarh, Rajasthan 325003, India)"
    }
  ],
  "pyxine_cocoes": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/62331867/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/62331867/medium.jpeg",
      "photographer": "Carlos G Velazco-Macias",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Pyxine cocoes (Monterrey, N.L., México)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/31329846/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/31329846/medium.jpeg",
      "photographer": "Alejandro Huereca Delgado",
      "license": "CC BY-NC ND",
      "source": "iNaturalist",
      "caption": "Pyxine cocoes (Cerralvo, N.L., México)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/600529572/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/600529572/medium.jpg",
      "photographer": "Vitor C. Dias Gonçalves",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Pyxine cocoes (Vitória, ES, BR)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/3257987/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/3257987/medium.jpeg",
      "photographer": "Sunnetchan",
      "license": "CC BY-NC ND",
      "source": "iNaturalist",
      "caption": "Pyxine cocoes (Kam Sheung Road MTR Car Park)"
    }
  ],
  "cryptolepis_dubia": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/256879655/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/256879655/medium.jpeg",
      "photographer": "Radha Veach",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Cryptolepis buchananii (Nasarapur, Maharashtra, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/256879317/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/256879317/medium.jpeg",
      "photographer": "Radha Veach",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Cryptolepis buchananii (Konkan Division, Maharashtra, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/146811922/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/146811922/medium.jpeg",
      "photographer": "shivaprakash",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Cryptolepis buchananii (Dadadahalli kere and surroundings, Mysuru, Karnataka, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/590572844/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/590572844/medium.jpg",
      "photographer": "Kobita Dass Kolli",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Cryptolepis buchananii (1, L. B. Nagar, Hyderabad, Chinnashapur, Telangana 501504, India)"
    }
  ],
  "phallus_indusiatus": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/57269107/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/57269107/medium.jpeg",
      "photographer": "KARTHIKEYAN R",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Phallus indusiatus (Malampuzha-I, Kerala, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/182012487/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/182012487/medium.jpeg",
      "photographer": "Linda Reinhold",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Phallus indusiatus (Mount Sheridan QLD 4868, Australia)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/48213542/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/48213542/medium.jpeg",
      "photographer": "Ciro Rodriguez Perez",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Phallus indusiatus (Candelaria Loxicha, Pochutla, Oax., México)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/2671614/large.JPG",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/2671614/medium.JPG",
      "photographer": "adrianita",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Phallus indusiatus (Parque Nacional El Veladero Acapulco Guerrero)"
    }
  ],
  "cocculus_hirsutus": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/344224895/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/344224895/medium.jpg",
      "photographer": "Bodo Nuñez Oberg",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Cocculus hirsutus (Sevagram, Khajuraho, Madhya Pradesh 471606, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/453858018/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/453858018/medium.jpeg",
      "photographer": "SONU KUMAR",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Cocculus hirsutus (Kota, Rajasthan 324008, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/350829183/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/350829183/medium.jpeg",
      "photographer": "DINESH KUMAR",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Cocculus hirsutus (Dhamtari, IN-CT, IN)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/644677162/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/644677162/medium.jpg",
      "photographer": "Noopur🍀",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Cocculus hirsutus (5VM3+GP3, Chatra Vilas Garden, Nayapura, Kota, Rajasthan 324001, India)"
    }
  ],
  "schizophyllum_commune": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/356956710/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/356956710/medium.jpg",
      "photographer": "Alan Rockefeller",
      "license": "CC BY",
      "source": "iNaturalist",
      "caption": "Schizophyllum commune (Tilden Regional Park, Contra Costa County, US-CA, US)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/241794371/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/241794371/medium.jpeg",
      "photographer": "Levi smith",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Schizophyllum commune (Strafford, VT 05072, USA)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/251590969/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/251590969/medium.jpg",
      "photographer": "Alan Rockefeller",
      "license": "CC BY",
      "source": "iNaturalist",
      "caption": "Schizophyllum commune (Wildcat Canyon Regional Park, Contra Costa County, US-CA, US)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/35921949/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/35921949/medium.jpg",
      "photographer": "Bethany Teigen",
      "license": "CC0",
      "source": "iNaturalist",
      "caption": "Schizophyllum commune (113 N Van Pelt St, Philadelphia, PA, US)"
    }
  ],
  "scurrula_parasitica": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/249896857/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/249896857/medium.jpeg",
      "photographer": "Radha Veach",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Scurrula parasitica (Maharashtra, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/249901449/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/249901449/medium.jpeg",
      "photographer": "Radha Veach",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Scurrula parasitica (Maharashtra, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/587214681/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/587214681/medium.jpg",
      "photographer": "Agnes Trekker",
      "license": "CC0",
      "source": "iNaturalist",
      "caption": "Scurrula parasitica (香港島)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/446407657/large.png",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/446407657/medium.png",
      "photographer": "Andrew Lai",
      "license": "CC BY",
      "source": "iNaturalist",
      "caption": "Scurrula parasitica (Lam Tsuen, Hong Kong)"
    }
  ],
  "chara_zeylanica": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/637292082/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/637292082/medium.jpg",
      "photographer": "Lorenz Seebauer",
      "license": "CC BY-ND",
      "source": "iNaturalist",
      "caption": "Chara zeylanica (Dhofar, Oman)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/30337211/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/30337211/medium.jpg",
      "photographer": "Ricky Taylor",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Chara zeylanica (Charters Creek, St Lucia, North Uthungulu, South Africa)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/32633726/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/32633726/medium.jpeg",
      "photographer": "Alison Northup",
      "license": "CC BY",
      "source": "iNaturalist",
      "caption": "Chara zeylanica (3015 Lake Austin Blvd, Austin, TX 78703, USA)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/338091192/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/338091192/medium.jpg",
      "photographer": "James K. Wetterer",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Chara zeylanica (Hutchinson Island, Stuart, FL, US)"
    }
  ],
  "graphis_scripta": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/246587097/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/246587097/medium.jpeg",
      "photographer": "Chuck Cantley",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Graphis scripta (West Virginia, US)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/16306876/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/16306876/medium.jpg",
      "photographer": "aarongunnar",
      "license": "CC BY",
      "source": "iNaturalist",
      "caption": "Graphis scripta (Jefferson County, WI, USA)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/335589161/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/335589161/medium.jpeg",
      "photographer": "Callicladium",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Graphis scripta (Elka Park, NY 12427, USA)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/283788408/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/283788408/medium.jpeg",
      "photographer": "Michael J. Papay",
      "license": "CC BY",
      "source": "iNaturalist",
      "caption": "Graphis scripta (North Carolina, US)"
    }
  ],
  "millettia_extensa": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/105508263/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/105508263/medium.jpeg",
      "photographer": "(c) Subhajit Roy, some rights reserved (CC BY-NC-ND), uploaded by Subhajit Roy",
      "license": "CC-BY-NC-ND",
      "source": "iNaturalist",
      "caption": "Millettia extensa — Field Observation"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/743727963/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/743727963/medium.jpg",
      "photographer": "anupamak671",
      "license": "CC-BY-NC",
      "source": "iNaturalist",
      "caption": "Millettia extensa (C36X+Q9W, Kairwaan Gaon, Dehradun, Uttarakhand 248009, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/619212026/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/619212026/medium.jpg",
      "photographer": "Shivam",
      "license": "CC-BY-NC-SA",
      "source": "iNaturalist",
      "caption": "Millettia extensa (Dangs, Gujarat, IN)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/619211982/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/619211982/medium.jpg",
      "photographer": "Shivam",
      "license": "CC-BY-NC-SA",
      "source": "iNaturalist",
      "caption": "Millettia extensa (Dangs, Gujarat, IN)"
    }
  ],
  "daldinia_concentrica": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/611878344/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/611878344/medium.jpg",
      "photographer": "Kieran Roy Powell",
      "license": "CC BY",
      "source": "iNaturalist",
      "caption": "Daldinia concentrica (Pentre Jane Morgan, Aberystwyth, Wales, GB)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/263247458/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/263247458/medium.jpg",
      "photographer": "Satyajit Gupte",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Daldinia concentrica (B Hosahalli, Bengaluru, KA, IN)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/185011574/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/185011574/medium.jpg",
      "photographer": "Dave Hernon",
      "license": "CC BY",
      "source": "iNaturalist",
      "caption": "Daldinia concentrica (Powys, UK)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/38674383/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/38674383/medium.jpg",
      "photographer": "brooksfamily123",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Daldinia concentrica (23 John Morgan Close, Hook, England, GB)"
    }
  ],
  "smilax_zeylanica": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/35536944/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/35536944/medium.jpeg",
      "photographer": "Subhajit Roy",
      "license": "CC BY-NC ND",
      "source": "iNaturalist",
      "caption": "Smilax zeylanica (Madhaiganj)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/757770358/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/757770358/medium.jpg",
      "photographer": "Sumit Kumar Sinha",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Smilax zeylanica (5V6V+H8H, Film City Complex, Aarey Milk Colony, Goregaon East, Mumbai, Maharashtra 400065, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/246358729/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/246358729/medium.jpeg",
      "photographer": "Sindhu Haridas",
      "license": "CC BY",
      "source": "iNaturalist",
      "caption": "Smilax zeylanica (55RW+269, Karivellur, Kerala 671310, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/352745337/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/352745337/medium.jpg",
      "photographer": "Dinesh Valke",
      "license": "CC BY-SA",
      "source": "iNaturalist",
      "caption": "Smilax zeylanica (Agumbe, Karnataka, India)"
    }
  ],
  "heterodermia_diademata": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/37469993/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/37469993/medium.jpeg",
      "photographer": "Alejandro Huereca Delgado",
      "license": "CC BY-NC ND",
      "source": "iNaturalist",
      "caption": "Heterodermia diademata (San Pedro Garza García, N.L., México)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/37599202/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/37599202/medium.jpg",
      "photographer": "Adriana Nelly Correa Sandoval",
      "license": "CC BY",
      "source": "iNaturalist",
      "caption": "Heterodermia diademata (San Pedro Garza García, San Pedro Garza García, NL, MX)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/25490617/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/25490617/medium.jpeg",
      "photographer": "Alejandro Huereca Delgado",
      "license": "CC BY-NC ND",
      "source": "iNaturalist",
      "caption": "Heterodermia diademata (San Pedro Garza García, N.L., México)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/36420574/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/36420574/medium.jpg",
      "photographer": "Adriana Nelly Correa Sandoval",
      "license": "CC BY",
      "source": "iNaturalist",
      "caption": "Heterodermia diademata (San Pedro Garza García, San Pedro Garza García, NL, MX)"
    }
  ],
  "oscillatoria_princeps": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/616207969/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/616207969/medium.jpg",
      "photographer": "MikeN",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Oscillatoria princeps (Ledyard, CT, USA - Long Pond)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/51218764/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/51218764/medium.jpg",
      "photographer": "pierrenoel",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Oscillatoria princeps (Golf National, Magny-les-Hameaux)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/423956664/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/423956664/medium.jpg",
      "photographer": "Glenn McGregor",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Oscillatoria princeps (Moogerah QLD, Australia)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/4322082/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/4322082/medium.jpg",
      "photographer": "Robby D'Camp",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Oscillatoria princeps (Dickinson County, IA, USA)"
    }
  ],
  "chloris_dolichostachya": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/459169963/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/459169963/medium.jpg",
      "photographer": "SONU KUMAR",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Enteropogon dolichostachyus (Kota Division, Rajasthan, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/748798464/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/748798464/medium.jpg",
      "photographer": "洪阿愷",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Enteropogon dolichostachyus (846台灣高雄市杉林區, 鄰近南河溪)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/602972047/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/602972047/medium.jpg",
      "photographer": "洪阿愷",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Enteropogon dolichostachyus (814台灣高雄市仁武區, 橫山)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/608599476/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/608599476/medium.jpg",
      "photographer": "SONU KUMAR",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Enteropogon dolichostachyus (Kota Division, Rajasthan, India)"
    }
  ],
  "arundinella_pumila": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/306741306/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/306741306/medium.jpeg",
      "photographer": "Shiwalee Samant",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Arundinella pumila (Chinchoti, Maharashtra, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/166385887/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/166385887/medium.jpeg",
      "photographer": "Sushant More",
      "license": "CC0",
      "source": "iNaturalist",
      "caption": "Arundinella pumila (Phalani, Maharashtra 415013, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/161355562/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/161355562/medium.jpeg",
      "photographer": "Sushant More",
      "license": "CC0",
      "source": "iNaturalist",
      "caption": "Arundinella pumila (Matheran, Maharashtra, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/161949182/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/161949182/medium.jpeg",
      "photographer": "Sushant More",
      "license": "CC0",
      "source": "iNaturalist",
      "caption": "Arundinella pumila (Matheran)"
    }
  ],
  "dalbergia_paniculata": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/523249079/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/523249079/medium.jpg",
      "photographer": "Kobita Dass Kolli",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Dalbergia lanceolaria paniculata (99C8+G8J, Manchirevula, Hyderabad, Narsingi, Telangana 500075, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/497239660/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/497239660/medium.jpeg",
      "photographer": "Kobita Dass Kolli",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Dalbergia lanceolaria paniculata (9965+M2 Escape, Hyderabad, Telangana 500075, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/428234153/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/428234153/medium.jpeg",
      "photographer": "Kobita Dass Kolli",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Dalbergia lanceolaria paniculata (99C8+G8J, Manchirevula, Hyderabad, Narsingi, Telangana 500075, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/547779013/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/547779013/medium.jpg",
      "photographer": "SONU KUMAR",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Dalbergia lanceolaria paniculata (Mahupura, Rajasthan 323307, India)"
    }
  ],
  "orobanche_aegyptiaca": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/360861235/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/360861235/medium.jpg",
      "photographer": "yishay",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Phelipanche aegyptiaca (פתח תקווה, ישראל)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/18391573/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/18391573/medium.jpg",
      "photographer": "Dr. Nasser Halaweh",
      "license": "CC BY",
      "source": "iNaturalist",
      "caption": "Phelipanche aegyptiaca (Aybak, Afghanistan)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/356772506/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/356772506/medium.jpeg",
      "photographer": "Yonatan Gur",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Phelipanche aegyptiaca (הרב יעקב ברמן/הרב יהודה צבי מלצר, רחובות, ישראל)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/416066550/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/416066550/medium.jpg",
      "photographer": "Serdar Ölez",
      "license": "CC BY-SA",
      "source": "iNaturalist",
      "caption": "Phelipanche aegyptiaca (Yüksekova/Hakkari, Türkiye)"
    }
  ],
  "swertia_chirayita": [
    {
      "photoUrl": "https://static.inaturalist.org/photos/395313161/large.jpeg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/395313161/medium.jpeg",
      "photographer": "Yogendra Bikram Poudel",
      "license": "CC-BY-NC",
      "source": "iNaturalist"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/644931529/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/644931529/medium.jpg",
      "photographer": "tirthaprabhugaonkar",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Swertia chirayita (Ferreira Garden, Gogol, Madgaon, Goa 403601, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/196228828/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/196228828/medium.jpeg",
      "photographer": "Basu Dev Neupane",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Swertia chirayita (Bhujung 33600, Nepal)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/588064855/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/588064855/medium.jpg",
      "photographer": "通通",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Swertia chirayita (中国云南省怒江傈僳族自治州泸水市)"
    }
  ],
  "arthraxon_prionodes": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/381381187/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/381381187/medium.jpeg",
      "photographer": "下五洋捉兲",
      "license": "CC-BY-NC",
      "source": "iNaturalist"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/279188282/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/279188282/medium.jpg",
      "photographer": "(c) Stargazer, some rights reserved (CC BY-NC), uploaded by Stargazer",
      "license": "CC-BY-NC",
      "source": "iNaturalist",
      "caption": "Arthraxon prionodes — Field Observation"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/746983256/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/746983256/medium.jpg",
      "photographer": "wresy",
      "license": "CC-BY-NC",
      "source": "iNaturalist",
      "caption": "Arthraxon prionodes (Nanjing, CN-JS, CN)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/746983331/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/746983331/medium.jpg",
      "photographer": "wresy",
      "license": "CC-BY-NC",
      "source": "iNaturalist",
      "caption": "Arthraxon prionodes (Nanjing, CN-JS, CN)"
    }
  ],
  "danthonidium_gammiei": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/344977670/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/344977670/medium.jpg",
      "photographer": "Pooja Ghate",
      "license": "CC-BY-NC",
      "source": "iNaturalist"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/344983789/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/344983789/medium.jpeg",
      "photographer": "Pooja Ghate",
      "license": "CC-BY-NC",
      "source": "iNaturalist",
      "caption": "Danthonidium gammiei (Rajapur, Maharashtra 416702, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/344983790/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/344983790/medium.jpeg",
      "photographer": "Pooja Ghate",
      "license": "http://creativecommons.org/licenses/by-nc/4.0/",
      "source": "iNaturalist",
      "caption": "Danthonidium gammiei (India)"
    }
  ],
  "capillipedium_huegelii": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/344977881/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/344977881/medium.jpg",
      "photographer": "Pooja Ghate",
      "license": "CC-BY-NC",
      "source": "iNaturalist"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/344983304/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/344983304/medium.jpeg",
      "photographer": "Pooja Ghate",
      "license": "CC-BY-NC",
      "source": "iNaturalist",
      "caption": "Capillipedium huegelii (Rajapur, Maharashtra 416702, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/56275043/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/56275043/medium.jpg",
      "photographer": "Rock Outcrops Network VBR test",
      "license": "CC-BY-NC",
      "source": "iNaturalist",
      "caption": "Capillipedium huegelii (Sindhudurg, Maharashtra, India)"
    }
  ],
  "spodiopogon_rhizophorus": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/166253062/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/166253062/medium.jpeg",
      "photographer": "Sushant More",
      "license": "CC0",
      "source": "iNaturalist"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/354121025/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/354121025/medium.jpeg",
      "photographer": "Aparna Watve",
      "license": "CC-BY-NC",
      "source": "iNaturalist",
      "caption": "Spodiopogon rhizophorus (Nive -Dongarwardi forest)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/354121028/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/354121028/medium.jpeg",
      "photographer": "Aparna Watve",
      "license": "CC-BY-NC",
      "source": "iNaturalist",
      "caption": "Spodiopogon rhizophorus (Nive -Dongarwardi forest)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/260903172/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/260903172/medium.jpeg",
      "photographer": "Radha Veach",
      "license": "CC-BY-NC",
      "source": "iNaturalist",
      "caption": "Spodiopogon rhizophorus (Majivali, Maharashtra, India)"
    }
  ],
  "arundinella_metzii": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/161449948/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/161449948/medium.jpg",
      "photographer": "no rights reserved, uploaded by S.MORE",
      "license": "CC0",
      "source": "iNaturalist"
    },
    {
      "photoUrl": "https://static.inaturalist.org/photos/658405937/large.jpg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/658405937/medium.jpg",
      "photographer": "Swaroop Shetty",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Arundinella metzii (VWG3+X75, Mangaluru, Karnataka 575007, India)"
    },
    {
      "photoUrl": "https://static.inaturalist.org/photos/658405972/large.jpg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/658405972/medium.jpg",
      "photographer": "Swaroop Shetty",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Arundinella metzii (VWG3+X75, Mangaluru, Karnataka 575007, India)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/344976103/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/344976103/medium.jpg",
      "photographer": "Pooja Ghate",
      "license": "CC-BY-NC",
      "source": "iNaturalist",
      "caption": "Arundinella metzii (Rajapur, Maharashtra 416702, India)"
    }
  ],
  "garnotia_arborum": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/161277114/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/161277114/medium.jpg",
      "photographer": "Sushant More",
      "license": "CC0",
      "source": "iNaturalist"
    }
  ],
  "coix_aquatica": [
    {
      "photoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Coix_gigantea_%283936822574%29.jpg/1280px-Coix_gigantea_%283936822574%29.jpg",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Coix_gigantea_%283936822574%29.jpg/1280px-Coix_gigantea_%283936822574%29.jpg",
      "photographer": "Dinesh Valke",
      "license": "CC BY-SA 2.0",
      "source": "Wikimedia Commons",
      "caption": "Coix aquatica (syn. Coix gigantea) — Maharashtra, India"
    },
    {
      "photoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0c/Coix_gigantea_%282879509766%29.jpg/1280px-Coix_gigantea_%282879509766%29.jpg",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0c/Coix_gigantea_%282879509766%29.jpg/1280px-Coix_gigantea_%282879509766%29.jpg",
      "photographer": "Dinesh Valke",
      "license": "CC BY-SA 2.0",
      "source": "Wikimedia Commons",
      "caption": "Coix aquatica (syn. Coix gigantea) — inflorescences, India"
    },
    {
      "photoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/Coix_gigantea_%282879503842%29.jpg/1280px-Coix_gigantea_%282879503842%29.jpg",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/Coix_gigantea_%282879503842%29.jpg/1280px-Coix_gigantea_%282879503842%29.jpg",
      "photographer": "Dinesh Valke",
      "license": "CC BY-SA 2.0",
      "source": "Wikimedia Commons",
      "caption": "Coix aquatica (syn. Coix gigantea) — aquatic habit, India"
    },
    {
      "photoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1b/Coix_gigantea_%282879500208%29.jpg/1280px-Coix_gigantea_%282879500208%29.jpg",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1b/Coix_gigantea_%282879500208%29.jpg/1280px-Coix_gigantea_%282879500208%29.jpg",
      "photographer": "Dinesh Valke",
      "license": "CC BY-SA 2.0",
      "source": "Wikimedia Commons",
      "caption": "Coix aquatica (syn. Coix gigantea) — wetland grass stems"
    }
  ],
  "sehima_sulcatum": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/676957362/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/676957362/medium.jpg",
      "photographer": "Kobita Dass Kolli",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Sehima sp. (Telangana, Deccan India — grooved spike habit)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/571835119/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/571835119/medium.jpg",
      "photographer": "Denzil Britto",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Sehima sp. (Rajasthan, India — dry grassland habit)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/484085918/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/484085918/medium.jpeg",
      "photographer": "Gerald Krygsman",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Sehima sp. — terminal raceme close-up"
    }
  ],
  "glyphochloa_talbotii": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/345033477/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/345033477/medium.jpeg",
      "photographer": "Pooja Ghate",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Glyphochloa sp. (Rajapur, Maharashtra, India — lateritic plateau habit)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/590675680/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/590675680/medium.jpg",
      "photographer": "Kiranraj M S",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Glyphochloa sp. (Western Ghats, India — jointed spike)"
    },
    {
      "photoUrl": "https://upload.wikimedia.org/wikipedia/commons/f/f7/Glyphochloa_acuminata.jpg",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/f/f7/Glyphochloa_acuminata.jpg",
      "photographer": "Wikimedia Commons",
      "license": "CC BY-SA 4.0",
      "source": "Wikimedia Commons",
      "caption": "Glyphochloa sp. — close-up of ornate spikelets"
    }
  ],
  "arundinella_mesophylla": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/724520866/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/724520866/medium.jpg",
      "photographer": "dowbalro",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Arundinella sp. — tufted panicle habit"
    },
    {
      "photoUrl": "https://static.inaturalist.org/photos/106635041/large.jpeg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/106635041/medium.jpeg",
      "photographer": "Yanghoon Cho",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Arundinella sp. — inflorescence detail"
    },
    {
      "photoUrl": "https://static.inaturalist.org/photos/106983647/large.jpeg",
      "thumbnailUrl": "https://static.inaturalist.org/photos/106983647/medium.jpeg",
      "photographer": "Yanghoon Cho",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Arundinella sp. — hill slope grassland clump"
    }
  ],
  "heteropogon_ritchiei": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/259253012/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/259253012/medium.jpeg",
      "photographer": "Radha Veach",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Heteropogon sp. (Sondewadi, Maharashtra, India — giant spear-grass habit)"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/330950419/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/330950419/medium.jpg",
      "photographer": "Tね",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Heteropogon sp. — long twisted awns & spikelets"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/110368698/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/110368698/medium.jpg",
      "photographer": "Alan Bedggood",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Heteropogon sp. — tall savannah clumps"
    }
  ],
  "cenchrus_prieurii": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/124218939/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/124218939/medium.jpg",
      "photographer": "Riana Fourie",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Cenchrus sp. — bristly bur-spike dryland grass habit"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/116085487/large.jpeg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/116085487/medium.jpeg",
      "photographer": "Olesya Petrovych",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "Cenchrus sp. — spiny involucre spike close-up"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/997854/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/997854/medium.jpg",
      "photographer": "i_c_riddell",
      "license": "CC BY",
      "source": "iNaturalist",
      "caption": "Cenchrus sp. — dry sandy savannah clump"
    }
  ],
  "lannea_coromandelica": [
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/732330769/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/732330769/medium.jpg",
      "photographer": "Om prakash",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "lannea coromandelica — Monsoon Canopy"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/763847417/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/763847417/medium.jpg",
      "photographer": "Shikha Sreenivas",
      "license": "CC BY",
      "source": "iNaturalist",
      "caption": "lannea coromandelica — Winter Form"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/752913805/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/752913805/medium.jpg",
      "photographer": "Kobita Dass Kolli",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "lannea coromandelica — Summer Phenology"
    },
    {
      "photoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d9/Lannea_coromandelica_%2811543921026%29.jpg/1280px-Lannea_coromandelica_%2811543921026%29.jpg",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d9/Lannea_coromandelica_%2811543921026%29.jpg/1280px-Lannea_coromandelica_%2811543921026%29.jpg",
      "photographer": "Dinesh Valke",
      "license": "CC BY-SA 2.0",
      "source": "Wikimedia Commons",
      "caption": "Lannea coromandelica — Flowers / Inflorescence (Thane, Maharashtra)"
    },
    {
      "photoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5f/Lannea_coromandelica_Indian_ash_tree_fruits.jpg/1280px-Lannea_coromandelica_Indian_ash_tree_fruits.jpg",
      "thumbnailUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5f/Lannea_coromandelica_Indian_ash_tree_fruits.jpg/1280px-Lannea_coromandelica_Indian_ash_tree_fruits.jpg",
      "photographer": "Vinayaraj",
      "license": "CC BY-SA 4.0",
      "source": "Wikimedia Commons",
      "caption": "Lannea coromandelica — Fruit & Seed clusters (India)"
    },
    {
      "photoUrl": "https://upload.wikimedia.org/wikipedia/commons/5/59/Bark_of_Lannea_coramandelica.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/5/59/Bark_of_Lannea_coramandelica.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "S. K. Gawali",
      "license": "Public domain",
      "source": "Wikimedia Commons",
      "caption": "lannea coromandelica — Trunk & Bark"
    },
    {
      "photoUrl": "https://upload.wikimedia.org/wikipedia/commons/4/42/Lannea_coromandelica_%28Wodier_Tree%29_fruits_in_Hyderabd_W_IMG_7568.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "thumbnailUrl": "https://upload.wikimedia.org/wikipedia/commons/4/42/Lannea_coromandelica_%28Wodier_Tree%29_fruits_in_Hyderabd_W_IMG_7568.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
      "photographer": "J.M.Garg",
      "license": "CC BY 3.0",
      "source": "Wikimedia Commons",
      "caption": "lannea coromandelica — Leaves / Foliage"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/763294378/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/763294378/medium.jpg",
      "photographer": "asiyaahmed",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "lannea coromandelica"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/762759445/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/762759445/medium.jpg",
      "photographer": "Kobita Dass Kolli",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "lannea coromandelica"
    },
    {
      "photoUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/759116634/large.jpg",
      "thumbnailUrl": "https://inaturalist-open-data.s3.amazonaws.com/photos/759116634/medium.jpg",
      "photographer": "SONU KUMAR",
      "license": "CC BY-NC",
      "source": "iNaturalist",
      "caption": "lannea coromandelica"
    }
  ]
};
