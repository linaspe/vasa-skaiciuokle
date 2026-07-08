import { useState } from "react";
import { Alert, Card, Col, Row, Stack, Table } from "react-bootstrap";

import rinkliavosSuma from "../shared/skaiciuokle/rinkliavosSuma.js";
import tarifulentele from "../shared/skaiciuokle/tarifai.json";
import SkaiciuoklesParmetrai from "./SkaiciuoklesParmetrai.jsx";
import vasaLogo from "../shared/vasa-logo.svg";

// --- Component-level constants derived from static data ---

// Extract unique categories for the dropdown menu.
const uniqueKategorijos = [
  ...new Set(tarifulentele.map((t) => t.nto_kategorija)),
];

// Find the default category marked in the JSON file.
const defaultKategorija =
  tarifulentele.find((t) => t.default_nto === "TRUE")?.nto_kategorija || "";

/**
 * Displays the calculated fee results in a table.
 */
const RinkliavosRezultatai = ({ pastoviojiDalis, kintamojiDalis }) => {
  const formatCurrency = (num) => num.toFixed(2).replace(".", ",");
  const bendraSuma = pastoviojiDalis + kintamojiDalis;

  return (
    <Card body>
      <Table striped bordered hover size="sm">
        <thead>
          <tr>
            <th className="fw-bold">Apskaičiuota  rinkliava už 2026 metus</th>
            <th className="text-end fw-bold text-nowrap">Suma</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Pastovioji dalis</td>
            <td className="text-end text-nowrap">{formatCurrency(pastoviojiDalis)} €</td>
          </tr>
          <tr>
            <td>Kintamoji dalis</td>
            <td className="text-end text-nowrap">{formatCurrency(kintamojiDalis)} €</td>
          </tr>
          <tr className="fw-bold">
            <td>Bendra suma</td>
            <td className="text-end text-nowrap">{formatCurrency(bendraSuma)} €</td>
          </tr>
        </tbody>
      </Table>
    </Card>
  );
};

/**
 * Displays the details of the tariff that was applied for the calculation.
 */
const PritaikytasTarifas = ({ tarifas, konteinerioTipas }) => {
  if (!tarifas) {
    return null;
  }

  return (
    <Card className="mt-2">
      <Card.Body>
        <Card.Title as="h6">Pritaikytas tarifas:</Card.Title>
        <Card.Text as="div">
          <small>
            Pastoviosios dalies tarifas: {tarifas.pastoviosios_tarifas} €.
          </small>
          <br />
          <small>
            Kintamosios dalies tarifas:{" "}
            {konteinerioTipas === "Kolektyvinis"
              ? `${tarifas.kintamosios_tarifas} €.`
              : "11.11  € už kub.m."}
          </small>
          {/*<br />*/}
          {/*<small>Formulė: {tarifas.formule}</small>*/}
          <br />
          {konteinerioTipas === "Individualus" && (
            <small>
              Rinkliavos kintamoji dalis, kai prie nekilnojamojo turto objekto
              priskirtas individualaus naudojimo mišrių komunalinių atliekų
              konteineris, skaičiuojama Rinkliavos kintamosios dedamąją
              dauginant iš mišrių komunalinių atliekų konteinerio tūrio
              (dydžio), ištuštinimų kiekio per metus ir konteinerių
              skaičiaus.{" "}
            </small>
          )}{" "}
          {konteinerioTipas === "Kolektyvinis" && (
            <small>
              Pastovioji ir kintamoji dalys apskaičiuojamos objekto bendrą plotą
              (kv. m) padauginus iš{" "}
              <a
                href="https://e-seimas.lrs.lt/portal/legalAct/lt/TAD/9d2846c2ef0b11e6be918a531b2126ab/asr"
                target="_blank"
                rel="noopener noreferrer"
              >
                Nuostatuose
              </a>{" "}
              numatytų tarifų ir mokestinio laikotarpio mėnesių skaičiaus.{" "}
            </small>
          )}
          <br />
          {tarifas.formule === "kiekis" && (
            <small>
              Sandėliavimo paskirties pastatų kategorijos išdėstytos Vilniaus
              miesto savivaldybės tarybos 2017 m. vasario 1 d. sprendimu Nr.
              1-818 „Dėl Vilniaus miesto savivaldybės vietinės rinkliavos už
              komunalinių atliekų surinkimą iš atliekų turėtojų ir atliekų
              tvarkymą nuostatų patvirtinimo“ patvirtintų Vilniaus miesto
              savivaldybės vietinės rinkliavos už komunalinių atliekų ir
              komunalinėms atliekoms nepriskiriamų buityje susidarančių atliekų
              tvarkymą nuostatų 2 priedo 2 lentelėje.{" "}
            </small>
          )}
          <small>
            Daugiau apie rinkliavos skaičiavimą –{" "}
            <a
              href="https://vasa.lt/apie-rinkliava"
              target="_blank"
              rel="noopener noreferrer"
            >
              vasa.lt
            </a>{" "}
          </small>
        </Card.Text>
      </Card.Body>
    </Card>
  );
};

const RinkliavosSkaiciuokle = () => {
  const [formValues, setFormValues] = useState({
    paskirtis: defaultKategorija,
    // plotas: "100",
    pakelimai: "26",
  });

  const [konteinerioTipas, setKonteinerioTipas] = useState("Kolektyvinis");
  const [containerQuantities, setContainerQuantities] = useState({
    0.12: 1,
    0.24: 0,
    0.36: 0,
    0.6: 0,
    1.1: 0,
  });
  const [result, setResult] = useState(null);
  const containerSizes = Object.keys(containerQuantities);
  const handleSubmit = (e) => {
    e.preventDefault();
    const { paskirtis, plotas, pakelimai } = formValues;

    const calculatedResult = rinkliavosSuma(
      paskirtis,
      parseFloat(plotas),
      tarifulentele,
      konteinerioTipas,
      containerQuantities,
      parseInt(pakelimai),
    );
    setResult({
      ...calculatedResult,
      submittedKonteinerioTipas: konteinerioTipas,
    });
  };

  return (
    <Stack gap={3}>
      {/*<h3 style={{ display: "flex", alignItems: "center" }}>*/}
      {/*  <img*/}
      {/*    src={vasaLogo}*/}
      {/*    alt="VASA Logo"*/}
      {/*    style={{ height: "1.5em", marginRight: "0.5em" }}*/}
      {/*  />*/}
      {/*  Vilniaus miesto atliekų surinkimo rinkliavos skaičiuoklė už 2026 m.*/}
      {/*</h3>*/}
      {/*<h4 className="text-danger">Projektas</h4>*/}
      <SkaiciuoklesParmetrai
        formValues={formValues}
        setFormValues={setFormValues}
        handleSubmit={handleSubmit}
        uniqueKategorijos={uniqueKategorijos}
        konteinerioTipas={konteinerioTipas}
        setKonteinerioTipas={setKonteinerioTipas}
        containerQuantities={containerQuantities}
        setContainerQuantities={setContainerQuantities}
        containerSizes={containerSizes}
      />

      {result && result.error && (
        <Alert variant="danger" style={{ maxWidth: 450 }}>
          {result.error}
        </Alert>
      )}

      {result && !result.error && (
        <Row>
          <Col md={12}>
            <RinkliavosRezultatai
              pastoviojiDalis={result.PastoviojiDalis}
              kintamojiDalis={result.KintamojiDalis}
            />
            <PritaikytasTarifas
              tarifas={result.Tarifas}
              konteinerioTipas={result.submittedKonteinerioTipas}
            />
          </Col>
        </Row>
      )}
    </Stack>
  );
};

export default RinkliavosSkaiciuokle;