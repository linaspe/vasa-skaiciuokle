import React from "react";
import { Button, Card, Col, Form, Row, Stack } from "react-bootstrap";

const SkaiciuoklesParmetrai = ({
  formValues,
  setFormValues,
  handleSubmit,
  uniqueKategorijos,
  konteinerioTipas,
  setKonteinerioTipas,
  containerQuantities,
  setContainerQuantities,
  containerSizes,
}) => {
  const quantityOptions = Array.from(Array(11).keys()); // 0-10

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "plotas" && value !== "" && Number(value) < 0) {
      return;
    }
    setFormValues({ ...formValues, [name]: value });
  };

  const handleQuantityChange = (size, quantity) => {
    setContainerQuantities((prev) => ({ ...prev, [size]: quantity }));
  };

  const handleKonteinerioTipasChange = (e) => {
    setKonteinerioTipas(e.target.value);
  };

  const totalKubai = Object.entries(containerQuantities).reduce(
    (sum, [size, quantity]) => sum + Number(size) * quantity,
    0,
  );

  return (
    <Form onSubmit={handleSubmit}>
      <Stack gap={3}>
        <Row className="g-2">
          <Col md>
            <Form.Group controlId="paskirtis">
              <Form.Label>Paskirtis</Form.Label>
              <Form.Select
                name="paskirtis"
                value={formValues.paskirtis}
                onChange={handleChange}
                required
              >
                {uniqueKategorijos.map((kategorija) => (
                  <option key={kategorija} value={kategorija}>
                    {kategorija}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
          </Col>
          <Col md>
            <Form.Group controlId="plotas">
              <Form.Label>Plotas kv.m.</Form.Label>
              <Form.Control
                required
                name="plotas"
                type="number"
                value={formValues.plotas}
                onChange={handleChange}
                min="0"
                step="0.01"
              />
            </Form.Group>
          </Col>
        </Row>

        <Row className="g-2">
          <Col md>
            <Form.Group controlId="konteinerioTipas">
              <Form.Label>Konteinerio tipas</Form.Label>
              <Form.Select
                name="konteinerioTipas"
                value={konteinerioTipas}
                onChange={handleKonteinerioTipasChange}
              >
                <option value="Kolektyvinis">Kolektyvinis</option>
                <option value="Individualus">Individualus</option>
              </Form.Select>
            </Form.Group>
          </Col>
          {konteinerioTipas === "Individualus" && (
            <Col md>
              <Form.Group controlId="pakelimai">
                <Form.Label>Pakėlimai</Form.Label>
                <Form.Select
                  name="pakelimai"
                  value={formValues.pakelimai}
                  onChange={handleChange}
                  required
                >
                  <option value={12}>12</option>
                  <option value={26}>26</option>
                  <option value={52}>52</option>
                </Form.Select>
              </Form.Group>
            </Col>
          )}
        </Row>

        {konteinerioTipas === "Individualus" && (
          <Card body>
            <Stack gap={2}>
              <Row className="g-2">
                {containerSizes.map((size) => (
                  <Col key={size} xs={6} sm={4} md>
                    <Form.Group controlId={`container-qty-${size}`}>
                      <Form.Label>{`${size.replace(
                        ".",
                        ",",
                      )} m³ kiekis`}</Form.Label>
                      <Form.Select
                        value={containerQuantities[size]}
                        onChange={(e) =>
                          handleQuantityChange(size, e.target.value)
                        }
                      >
                        {quantityOptions.map((q) => (
                          <option key={q} value={q}>
                            {q}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </Col>
                ))}
              </Row>
              <div className="text-end fw-bold">
                Viso: {totalKubai.toFixed(2).replace(".", ",")} m³
              </div>
            </Stack>
          </Card>
        )}

        <div>
          <Button
            type="submit"
            variant="primary"
            disabled={!formValues.paskirtis}
          >
            Skaičiuoti
          </Button>
        </div>
      </Stack>
    </Form>
  );
};

export default SkaiciuoklesParmetrai;
