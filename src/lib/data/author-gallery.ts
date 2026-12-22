export interface AuthorGalleryPhoto {
  id: string;
  src: string;
  width: number;
  height: number;
  captionEn: string;
}

/**
 * Hand-picked photos of the site's founder with police officials and public
 * figures, supplied directly by the site owner (his own Instagram account,
 * @ramkumarg625) for use on the About page. Cropped from source screenshots
 * and stored as static assets under /public/branding/gallery.
 */
export const AUTHOR_GALLERY_PHOTOS: AuthorGalleryPhoto[] = [
  {
    id: "dy-cm-eknath-shinde",
    src: "/branding/gallery/dy-cm-eknath-shinde.jpg",
    width: 1000,
    height: 1000,
    captionEn: "A special meeting with Deputy CM Eknath Shinde",
  },
  {
    id: "dcp-purushottam-karad-north1",
    src: "/branding/gallery/dcp-purushottam-karad-north1.jpg",
    width: 1000,
    height: 987,
    captionEn: "Purushottam Karad, DCP North Zone 1",
  },
  {
    id: "dcp-mahesh-chimate-zone12",
    src: "/branding/gallery/dcp-mahesh-chimate-zone12.jpg",
    width: 1000,
    height: 1333,
    captionEn: "DCP Zone 12, Mahesh Chimate Sir",
  },
  {
    id: "spi-vivek-sonwane-mhb",
    src: "/branding/gallery/spi-vivek-sonwane-mhb.jpg",
    width: 1000,
    height: 1000,
    captionEn: "SPI Vivek Sonwane Sir — MHB Police Station",
  },
  {
    id: "spi-pushpalata-mandle-borivali",
    src: "/branding/gallery/spi-pushpalata-mandle-borivali.jpg",
    width: 1000,
    height: 1000,
    captionEn: "SPI Pushpalata Mandle — Borivali Police Station",
  },
  {
    id: "pi-mahesh-balwantrao-charkop",
    src: "/branding/gallery/pi-mahesh-balwantrao-charkop.jpg",
    width: 1000,
    height: 1000,
    captionEn: "Senior PI Mahesh Balwantrao — Charkop Police Station",
  },
  {
    id: "spi-anil-thakare-bangurnagar",
    src: "/branding/gallery/spi-anil-thakare-bangurnagar.jpg",
    width: 1000,
    height: 1000,
    captionEn: "SPI Anil Thakare Sir — Bangurnagar Police Station",
  },
  {
    id: "sho-ravi-malik-sindhora-varanasi",
    src: "/branding/gallery/sho-ravi-malik-sindhora-varanasi.jpg",
    width: 1000,
    height: 1000,
    captionEn: "SHO Ravi Malik — Sindhora Police Station, Varanasi",
  },
  {
    id: "dahisar-ps-officer-team",
    src: "/branding/gallery/dahisar-ps-officer-team.jpg",
    width: 1000,
    height: 1000,
    captionEn: "Dahisar Police Station officer team",
  },
  {
    id: "dahi-handi-utsav-2026",
    src: "/branding/gallery/dahi-handi-utsav-2026.jpg",
    width: 1000,
    height: 1000,
    captionEn: "At the Dahi Handi festival, 2026",
  },
];
