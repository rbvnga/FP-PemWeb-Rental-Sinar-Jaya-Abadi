export const INFO_USAHA = {
  nama: 'Rental Sinar Jaya Abadi',
  alamat:
    'Jl. Keputih Pewaris 2 No. 4, Kecamatan Sukolilo, Kota Surabaya, Jawa Timur',
  jamOperasional: [
    { hari: 'Senin – Sabtu', jam: '08.00 – 20.00 WIB' },
    { hari: 'Minggu', jam: '09.00 – 17.00 WIB' },
  ],
  teleponTampil: '0812-3456-7890',
  whatsappLink: 'https://wa.me/6281234567890',
  email: 'sinarjayaabadi@rental.local',
}

const alamatTerenkode = encodeURIComponent(INFO_USAHA.alamat)

export const LINK_PETA_EMBED = `https://www.google.com/maps?q=${alamatTerenkode}&output=embed`
export const LINK_PETA_BUKA = `https://www.google.com/maps/search/?api=1&query=${alamatTerenkode}`