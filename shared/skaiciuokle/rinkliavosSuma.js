function rinkliavosSuma(
  paskirtis,
  plotas,
  tarifai,
  konteinerioTipas,
  containerQuantities = {},
  pakelimai = 26, // konteinerio pakėlimų skaičius per metus
) {
  const tarifas = tarifai.find(
    (o) =>
      paskirtis === o.nto_kategorija &&
      plotas >= o.plotas_nuo &&
      plotas <= o.plotas_iki,
  );

  if (!tarifas) {
    return {
      Tarifas: null,
      PastoviojiDalis: 0,
      KintamojiDalis: 0,
      error: "Tarifas nerastas",
    };
  }

  // Patoviosios dalies skaičiavimas
  const pastoviojiDalis = Number(
    (
      (tarifas.formule === "plotas"
        ? Number((plotas * Number(tarifas.pastoviosios_tarifas)).toFixed(2))
        : Number(tarifas.pastoviosios_tarifas).toFixed(2)) * 12
    ).toFixed(2),
  );

  // Kintamosios dalies skaičiavimas
  let kintamojiDalis;
  if (konteinerioTipas === "Individualus") {
    const totalKubai = Object.entries(containerQuantities).reduce(
      (sum, [size, quantity]) => sum + Number(size) * Number(quantity),
      0,
    );
    const kubokaina = 11.11;
    kintamojiDalis = Number((kubokaina * totalKubai * pakelimai).toFixed(2));
  } else {
    // "Kolektyvinis"
    kintamojiDalis = Number(
      (tarifas.formule === "plotas"
        ? Number((plotas * Number(tarifas.kintamosios_tarifas)).toFixed(2))
        : Number(tarifas.kintamosios_tarifas.toFixed(2))) * 12,
    ).toFixed(2);
    kintamojiDalis = Number(kintamojiDalis);
  }

  return {
    Tarifas: tarifas,
    PastoviojiDalis: pastoviojiDalis,
    KintamojiDalis: kintamojiDalis,
  };
}

export default rinkliavosSuma;
