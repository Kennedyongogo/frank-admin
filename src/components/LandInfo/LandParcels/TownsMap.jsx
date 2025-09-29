import {
  getArea as getGeodeticArea,
  getLength as getGeodeticLength,
} from "ol/sphere";
import { Circle as CircleStyle, Fill, Stroke, Style, Text } from "ol/style";
import View from "ol/View";
import TileLayer from "ol/layer/Tile";
import VectorLayer from "ol/layer/Vector";
import VectorSource from "ol/source/Vector";
import Map from "ol/Map";
import { useState, useRef, useEffect } from "react";
import { OSM, XYZ } from "ol/source";
import {
  ZoomToExtent,
  defaults as defaultControls,
  ScaleLine,
  FullScreen,
  Attribution,
  Rotate,
  ZoomSlider,
} from "ol/control";
import { LineString, Polygon, Circle as CircleGeom, Point } from "ol/geom";
import { Draw } from "ol/interaction";
import Overlay from "ol/Overlay";
import GeoJSON from "ol/format/GeoJSON";
import {
  Checkbox,
  Box,
  Typography,
  Card,
  Divider,
  Paper,
  List,
  ListItem,
  ButtonGroup,
  Button,
  CircularProgress,
  Grid,
} from "@mui/material";
import { fromLonLat } from "ol/proj";
import {
  CancelOutlined,
  RectangleOutlined,
  Timeline,
  TripOrigin,
  Search as SearchIcon,
  MyLocation,
  ZoomIn,
  ZoomOut,
  Home,
} from "@mui/icons-material";
import FilterAndStyleBar from "./FilterAndStyleBar";
import { Layers, Satellite, Terrain } from "@mui/icons-material";
import proj4 from "proj4";
import { register } from "ol/proj/proj4.js";
import Projection from "ol/proj/Projection.js";
import { defaults as defaultInteractions } from "ol/interaction";
import { Feature } from "ol";
import { useNavigate } from "react-router-dom";
import { TextField, IconButton } from "@mui/material";

export default function TownsMap() {
  const [map, setMap] = useState(null);
  const [drawInteraction, setDrawInteraction] = useState(null);
  const mapRef = useRef();
  mapRef.current = map;
  const popupRef = useRef();
  const [popupContent, setPopupContent] = useState(null);
  const [loadingLayers, setLoadingLayers] = useState([]);
  const measureSource = new VectorSource();
  const [featureSelectEnabled, setFeatureSelectEnabled] = useState(true);
  const [activeBasemap, setActiveBasemap] = useState("OSM");
  const legendItems = [
    {
      label: "Subcounty Boundary",
      stroke: "#48CFCB",
      fill: "white",
      radius: 6,
      width: 2,
      table: "subcounties",
    },
    {
      label: "Ward Boundary",
      stroke: "#ED3EF7",
      fill: "white",
      radius: 4,
      width: 2,
      table: "wards",
    },
    {
      label: "Towns",
      stroke: "white",
      fill: "#0D7C66",
      radius: 8,
      width: 2,
      table: "Towns",
    },
  ];
  const [searchQuery, setSearchQuery] = useState("");

  const toggleBasemap = (label) => {
    setActiveBasemap(label);
    basemaps.forEach((basemap) => {
      basemap.layer.setVisible(basemap.label === label);
    });
  };

  useEffect(() => {
    const initialMap = new Map({
      target: "map",
      layers: basemaps.map((b) => b.layer),
      view: new View({
        zoom: 10,
        projection: "EPSG:4326",
        center: [34.7282, 0.0727],
      }),
      controls: defaultControls().extend([
        new ScaleLine(),
        new FullScreen(),
        new Attribution(),
        new Rotate(),
        new ZoomSlider(),
        new ZoomToExtent({
          extent: [34.615, 0.006, 34.85, 0.195],
        }),
      ]),
    });
    setMap(initialMap);
    return () => {
      initialMap.setTarget(null);
    };
  }, []);

  useEffect(() => {
    if (map) {
      const popupOverlay = new Overlay({
        element: popupRef.current,
        positioning: "bottom-center",
        stopEvent: false,
      });
      map.addOverlay(popupOverlay);
      map.on("singleclick", function (event) {
        if (featureSelectEnabled) {
          const features = map.getFeaturesAtPixel(event.pixel);

          if (features.length > 0) {
            const properties = features[0].getProperties();

            delete properties.geometry;
            delete properties.ID;
            delete properties.createdAt;
            delete properties.updatedAt;
            delete properties.User;
            delete properties.Coordinates;
            delete properties.Picture;

            if (properties?.RecTime != undefined) {
              properties.RecTime = properties.RecTime.split(" ")[0];
            }
            if (properties?.FRecTime != undefined) {
              properties.FRecTime = properties.FRecTime.split(" ")[0];
            }

            setPopupContent(properties);
            popupOverlay.setPosition(event.coordinate);
          } else {
            setPopupContent(null);
            popupOverlay.setPosition(undefined);
          }
        }
      });
    }
  }, [map, featureSelectEnabled]);

  useEffect(() => {
    if (map) {
      fetchAndDisplayTowns();
      fetchBoundaries();
    }
  }, [map]);

  const fetchAndDisplayTowns = async () => {
    try {
      const response = await fetch(`/api/adminUnits`);
      const data = await response.json();
      if (response.ok) {
        const townFeatures = [];
        console.log(data.data); // Check your data here

        data.data.forEach((item) => {
          // Create a point feature for each town using the coordinates in [longitude, latitude] format
          const pointFeature = new Feature({
            geometry: new Point([item.longitude, item.latitude]), // Correct order [longitude, latitude]
            ...item,
          });

          // Set style for each feature
          pointFeature.setStyle(
            new Style({
              image: new CircleStyle({
                radius: 8,
                fill: new Fill({ color: "#0D7C66" }), // Orange with 50% opacity
                stroke: new Stroke({ color: "white", width: 2 }),
              }),
              text: new Text({
                text: item?.name ?? "undefined", // Display regArea as label
                font: "16px Calibri,sans-serif",
                fill: new Fill({ color: "#0D7C66" }),
                overflow: true,
                offsetY: 16,
              }),
            })
          );

          // Add the point feature to the array
          townFeatures.push(pointFeature);
        });

        // Create a VectorSource with all town features
        const townVectorSource = new VectorSource({
          features: townFeatures,
        });

        // Create a VectorLayer and add it to the map
        const townVectorLayer = new VectorLayer({
          source: townVectorSource,
          title: "Towns",
        });

        // Add the town layer to the map
        mapRef.current.addLayer(townVectorLayer);

        // Optionally, fit the map view to the extent of all the features
        const extent = townVectorSource.getExtent();
        console.log(extent); // Logs the bounding extent of the town features

        mapRef.current.getView().fit(extent, {
          padding: [20, 20, 20, 20], // Optional padding around the features
          duration: 1000, // Smooth transition
        });
      }
    } catch (error) {
      console.log(error);
    }
  };

  const fetchBoundaries = async () => {
    try {
      const wards = await fetch(`/api/landparcels/boundaries?ward=true`);
      if (wards.ok) {
        const data = await wards.json();
        if (Array.isArray(data)) {
          const polygonFeatures = [];
          data.forEach((item) => {
            if (item.geom && item.geom.coordinates) {
              // Create polygon feature
              const polygonFeature = new Feature({
                geometry: new Polygon(item.geom.coordinates),
              });

              // Set style for the polygon feature
              polygonFeature.setStyle(
                new Style({
                  fill: new Fill({ color: "rgba(0, 128, 0, 0.4)" }),
                  stroke: new Stroke({ color: "#028e37", width: 1 }),
                })
              );

              // Set specific properties from item to polygonFeature, excluding objects
              Object.entries(item).forEach(([key, value]) => {
                if (typeof value !== "object") {
                  polygonFeature.set(key, value);
                }
              });
              // Add polygon feature to array
              polygonFeatures.push(polygonFeature);
            }
          });

          // Add the polygon layer
          const polygonVectorSource = new VectorSource({
            features: polygonFeatures,
          });

          const polygonVectorLayer = new VectorLayer({
            source: polygonVectorSource,
            title: "Plots",
          });

          mapRef.current.addLayer(polygonVectorLayer);
        }
      }
      const subcounties = await fetch(
        `/api/landparcels/boundaries?subcounty=true`
      );
      if (subcounties.ok) {
        const data = await subcounties.json();
        if (Array.isArray(data)) {
          const polygonFeatures = [];
          data.forEach((item) => {
            if (item.geom && item.geom.coordinates) {
              // Create polygon feature
              const polygonFeature = new Feature({
                geometry: new Polygon(item.geom.coordinates),
              });

              // Set style for the polygon feature
              polygonFeature.setStyle(
                new Style({
                  fill: new Fill({ color: "rgba(0, 128, 0, 0.4)" }),
                  stroke: new Stroke({ color: "#028e37", width: 1 }),
                })
              );

              // Set specific properties from item to polygonFeature, excluding objects
              Object.entries(item).forEach(([key, value]) => {
                if (typeof value !== "object") {
                  polygonFeature.set(key, value);
                }
              });
              // Add polygon feature to array
              polygonFeatures.push(polygonFeature);
            }
          });

          // Add the polygon layer
          const polygonVectorSource = new VectorSource({
            features: polygonFeatures,
          });

          const polygonVectorLayer = new VectorLayer({
            source: polygonVectorSource,
            title: "Plots",
          });

          mapRef.current.addLayer(polygonVectorLayer);
        }
      }
    } catch (error) {}
  };

  const addDrawInteraction = (type) => {
    if (drawInteraction) {
      map.removeInteraction(drawInteraction);
    }
    setFeatureSelectEnabled(false);

    const draw = new Draw({
      source: measureSource,
      type: type === "circle" ? "Circle" : type,
    });

    let sketch;
    let measureTooltipElement;
    let measureTooltip;

    const formatLengthOrArea = (geom) => {
      let output;

      if (geom instanceof LineString) {
        // Get length directly from the geometry in UTM (meters)
        const length = geom.getLength();
        output = `D: ${length.toLocaleString(undefined, {
          maximumFractionDigits: 2,
          minimumFractionDigits: 0,
        })} m`;
      } else if (geom instanceof Polygon) {
        // Get area directly from the geometry in UTM (square meters)
        const area = geom.getArea();
        output = `A: ${area.toLocaleString(undefined, {
          maximumFractionDigits: 2,
          minimumFractionDigits: 0,
        })} sq m`;
      } else if (geom instanceof CircleGeom) {
        // Calculate radius and area for a Circle
        const radius = geom.getRadius(); // Radius is in meters in UTM
        const area = Math.PI * Math.pow(radius, 2); // Area in square meters
        output = `R: ${radius.toLocaleString(undefined, {
          maximumFractionDigits: 2,
          minimumFractionDigits: 0,
        })} m, <br /> A: ${area.toLocaleString(undefined, {
          maximumFractionDigits: 2,
          minimumFractionDigits: 0,
        })} sq m`;
      }

      return output;
    };

    const createMeasureTooltip = () => {
      if (measureTooltipElement) {
        measureTooltipElement.parentNode.removeChild(measureTooltipElement);
      }
      measureTooltipElement = document.createElement("div");
      measureTooltipElement.className = "ol-tooltip ol-tooltip-measure";
      measureTooltip = new Overlay({
        element: measureTooltipElement,
        offset: [0, -15],
        positioning: "bottom-center",
      });
      map.addOverlay(measureTooltip);
    };

    draw.on("drawstart", (evt) => {
      sketch = evt.feature;

      let tooltipCoord = evt.coordinate;

      sketch.getGeometry().on("change", (event) => {
        const geom = event.target;
        const output = formatLengthOrArea(geom);
        tooltipCoord = geom.getLastCoordinate();

        measureTooltipElement.innerHTML = output;
        measureTooltip.setPosition(tooltipCoord);
      });
    });

    draw.on("drawend", (event) => {
      const geom = event.feature.getGeometry();
      const output = formatLengthOrArea(geom);
      const tooltipCoord = getCenterCoordinate(geom);

      measureTooltipElement.innerHTML = output;
      measureTooltip.setPosition(tooltipCoord);

      measureTooltipElement.className = "ol-tooltip ol-tooltip-static";
      measureTooltip.setOffset([0, 5]);

      sketch = null;
      measureTooltipElement = null;
      createMeasureTooltip();

      // Ensure the sketch is added to the map layer (measureSource)
      const vectorLayer = new VectorLayer({
        title: "measure",
        source: measureSource,
        style: new Style({
          stroke: new Stroke({
            color: "#9acd32",
            width: 2,
          }),
          fill: new Fill({
            color: "rgba(255, 255, 255, 0.2)",
          }),
          image: new CircleStyle({
            radius: 7,
            stroke: new Stroke({
              color: "#9acd32",
              width: 2,
            }),
            fill: new Fill({
              color: "rgba(255, 255, 255, 0.2)",
            }),
          }),
        }),
      });
      map.addLayer(vectorLayer);
    });

    createMeasureTooltip();
    map.addInteraction(draw);
    setDrawInteraction(draw);
  };

  const clearMeasurements = () => {
    setFeatureSelectEnabled(true); // Re-enable feature selection after drawing
    measureSource.clear(); // Clear the vector source
    map.getLayers().forEach((layer) => {
      if (layer instanceof VectorLayer && layer.get("title") === "measure") {
        map.removeLayer(layer); // Remove the measurement layer
      }
    });
    if (drawInteraction) {
      map.removeInteraction(drawInteraction);
    }
    map.getOverlays().clear(); // Remove any measurement overlays
  };

  const getCenterCoordinate = (geom) => {
    if (geom instanceof LineString) {
      // Calculate the midpoint of the LineString
      const coordinates = geom.getCoordinates();
      const midIndex = Math.floor(coordinates.length / 2);
      return coordinates[midIndex];
    } else if (geom instanceof Polygon) {
      // Calculate the centroid of the Polygon
      const extent = geom.getExtent();
      return [
        (extent[0] + extent[2]) / 2, // (minX + maxX) / 2
        (extent[1] + extent[3]) / 2, // (minY + maxY) / 2
      ];
    } else if (geom instanceof CircleGeom) {
      // Get the center of the Circle
      return geom.getCenter();
    }
    return null;
  };

  const handleSearch = async (query) => {
    try {
      const response = await fetch(`/api/adminunits?name=${query}`);
      const data = await response.json();

      if (response.ok && data.data.length > 0) {
        const town = data.data[0];
        // Create a point feature for the found town
        const point = new Point([town.longitude, town.latitude]);

        // Zoom to the found location
        map.getView().animate({
          center: [town.longitude, town.latitude],
          zoom: 14,
          duration: 1000,
        });
      }
    } catch (error) {
      console.error("Search error:", error);
    }
  };

  const zoomToUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        const coords = [position.coords.longitude, position.coords.latitude];
        map.getView().animate({
          center: coords,
          zoom: 15,
          duration: 1000,
        });
      });
    }
  };

  const zoomIn = () => {
    const view = map.getView();
    view.animate({
      zoom: view.getZoom() + 1,
      duration: 250,
    });
  };

  const zoomOut = () => {
    const view = map.getView();
    view.animate({
      zoom: view.getZoom() - 1,
      duration: 250,
    });
  };

  const zoomToHome = () => {
    map.getView().animate({
      center: [34.7282, 0.0727],
      zoom: 10,
      duration: 1000,
    });
  };

  return (
    <Card
      sx={{
        boxShadow: "0px 4px 16px #60606040",
        position: "relative",
        p: 0,
        borderRadius: "8px",
      }}
    >
      <div id="map" style={{ width: "100%", height: "90vh" }} />
      <Box
        sx={{
          position: "absolute",
          bottom: "2.3em",
          left: "0.5em",
          zIndex: 12,
          display: "flex",
          flexDirection: "column",
          gap: "8px",
        }}
      >
        <ButtonGroup orientation="vertical">
          {basemaps.map((basemap, index) => (
            <Button
              size="small"
              key={index}
              onClick={() => toggleBasemap(basemap.label)}
              variant={
                activeBasemap === basemap.label ? "contained" : "outlined"
              }
            >
              {basemap.icon}
            </Button>
          ))}
        </ButtonGroup>
      </Box>

      <Card
        sx={{
          position: "absolute",
          bottom: "1.5rem",
          backgroundColor: "rgba(255,255,255,0.7)",
          right: "0.5rem",
          py: 1,
          px: 2,
          borderRadius: "8px",
        }}
      >
        <Typography variant="h6">Legend</Typography>
        <Divider sx={{ mb: "10px" }} />
        {legendItems.map((item, i) => (
          <LegendItem key={i} item={item} map={map} />
        ))}
      </Card>
      <Paper
        ref={popupRef}
        sx={{
          position: "absolute",
          backgroundColor: "white",
          padding: "10px",
          borderRadius: "8px",
          display: popupContent ? "block" : "none",
          zIndex: 10,
          transform: "translate(-50%, -100%)",
        }}
      >
        {popupContent && (
          <Popup popupContent={popupContent} popupRef={popupRef} />
        )}
      </Paper>

      <Box
        sx={{
          position: "absolute",
          top: "2.3rem",
          right: "0.5rem",
          backgroundColor: "white",
          zIndex: 11,
          display: "flex",
          flexDirection: "column",
          gap: "8px",
        }}
      >
        <ButtonGroup orientation="vertical">
          <Button size="small" onClick={() => addDrawInteraction("LineString")}>
            <Timeline fontSize="small" />
          </Button>
          <Button size="small" onClick={() => addDrawInteraction("Polygon")}>
            <RectangleOutlined fontSize="small" />
          </Button>
          <Button size="small" onClick={() => addDrawInteraction("circle")}>
            <TripOrigin fontSize="small" />
          </Button>
          <Button size="small" onClick={clearMeasurements}>
            <CancelOutlined fontSize="small" />
          </Button>
        </ButtonGroup>
      </Box>
      <Box
        sx={{
          position: "absolute",
          top: "20%",
          right: "0.5rem",
          zIndex: 11,
          display: "flex",
          flexDirection: "column",
          gap: "8px",
        }}
      >
        {loadingLayers.map((label, index) => (
          <LoadingBar key={index} label={label} />
        ))}
      </Box>

      <Box
        sx={{
          position: "absolute",
          top: "0.5rem",
          left: "2.5rem",
          zIndex: 1000,
          backgroundColor: "white",
          padding: "8px",
          borderRadius: "4px",
          boxShadow: "0 2px 6px rgba(0,0,0,0.3)",
          display: "flex",
          alignItems: "center",
          gap: 1,
        }}
      >
        <TextField
          size="small"
          placeholder="Search towns..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyPress={(e) => {
            if (e.key === "Enter") {
              handleSearch(searchQuery);
            }
          }}
        />
        <IconButton onClick={() => handleSearch(searchQuery)}>
          <SearchIcon />
        </IconButton>
      </Box>

      <Box
        sx={{
          position: "absolute",
          top: "30%",
          right: "0.5rem",
          zIndex: 1000,
          backgroundColor: "white",
          borderRadius: "4px",
          boxShadow: "0 2px 6px rgba(0,0,0,0.3)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <IconButton onClick={zoomIn}>
          <ZoomIn />
        </IconButton>
        <IconButton onClick={zoomOut}>
          <ZoomOut />
        </IconButton>
        <IconButton onClick={zoomToUserLocation}>
          <MyLocation />
        </IconButton>
        <IconButton onClick={zoomToHome}>
          <Home />
        </IconButton>
      </Box>
    </Card>
  );
}

const basemaps = [
  {
    label: "OSM",
    layer: new TileLayer({
      source: new OSM(),
      title: "OSM",
      visible: true,
    }),
    icon: <Layers fontSize="small" />,
  },
  {
    label: "Satellite",
    layer: new TileLayer({
      source: new XYZ({
        url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/mapServer/tile/{z}/{y}/{x}", // Replace this with a proper Satellite tile URL
      }),
      title: "Satellite",
      visible: false,
    }),
    icon: <Satellite fontSize="small" />,
  },
  {
    label: "Terrain",
    layer: new TileLayer({
      source: new XYZ({
        url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/mapServer/tile/{z}/{y}/{x}", // OpenTopoMap
      }),
      title: "Terrain",
      visible: false,
    }),
    icon: <Terrain fontSize="small" />,
  },
];

const LegendItem = (props) => {
  const [showing, setShowing] = useState(true);

  useEffect(() => {
    if (props.map) {
      props.map.getLayers().forEach((layer) => {
        if (layer && layer.get("title") === props.item.label) {
          layer.setVisible(showing);
        }
      });
    }
  }, [showing, props.map, props.item.label]);

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        mb: "3px",
        gap: 1,
      }}
    >
      <Checkbox
        checked={showing}
        sx={{
          height: 10,
          width: 10,
        }}
        onChange={(e) => setShowing(e.target.checked)}
      />
      <Box
        sx={{
          border: `1px solid ${props.item.stroke}`,
          backgroundColor: props.item.fill,
          height: 16,
          width: 16,
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      />
      <Typography variant="body2">{props.item.label}</Typography>
    </Box>
  );
};

const LoadingBar = ({ label }) => {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        backgroundColor: "rgba(255, 255, 255, 0.8)",
        padding: "8px",
        borderRadius: "8px",
        mb: 1,
      }}
    >
      <CircularProgress size={20} sx={{ mr: 1 }} />
      <Typography variant="body2">{label} is loading...</Typography>
    </Box>
  );
};

const Popup = ({ popupRef, popupContent }) => {
  const navigate = useNavigate();
  const [parcels, setParcels] = useState(0);
  const [valuation, setValuation] = useState(null);
  const [billing, setBilling] = useState(null);

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const pres = await fetch(
          `/api/landparcels?limit=0&adminUnitId=${popupContent.id}`
        );
        if (pres.ok) {
          const data = await pres.json();
          console.log(data.total);

          setParcels(data.total);
        }
      } catch (error) {}
    };
    fetchCounts();
  }, [popupContent]);

  return (
    <Paper
      ref={popupRef}
      sx={{
        position: "absolute",
        backgroundColor: "white",
        padding: "10px",
        borderRadius: "8px",
        display: popupContent ? "block" : "none",
        zIndex: 10,
        transform: "translate(-50%, -100%)",
        minWidth: { xs: "85vw", md: "35vw" },
      }}
    >
      <Typography variant="subtitle1">Feature Details</Typography>
      <Divider sx={{ mb: "5px" }} />
      <Grid container spacing={2} p={1}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card
            sx={{
              borderRadius: "8px",
              p: 1,
              boxShadow: "0px 4px 16px #60606030",
              height: "100%",
            }}
          >
            <Typography>Admin Unit</Typography>
            <Divider sx={{ my: 1 }} />
            <Typography variant="body2" gutterBottom>
              <span style={{ color: "gray" }}>Name: </span> {popupContent.name}
            </Typography>
            <Typography variant="body2" gutterBottom>
              <span style={{ color: "gray" }}>SubCounty: </span>{" "}
              {popupContent.subCounty}
            </Typography>
            <Typography variant="body2" gutterBottom>
              <span style={{ color: "gray" }}>Ward: </span> {popupContent.ward}
            </Typography>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card
            sx={{
              borderRadius: "8px",
              p: 1,
              boxShadow: "0px 4px 16px #60606030",
              height: "100%",
            }}
          >
            <Typography>Summary</Typography>
            <Divider sx={{ my: 1 }} />
            <Typography variant="body2" gutterBottom>
              <span style={{ color: "gray" }}>Plots: </span> {parcels}
            </Typography>
            <Typography variant="body2" gutterBottom>
              <span style={{ color: "gray" }}>Paid: </span> Ksh {0}
            </Typography>
            <Typography variant="body2" gutterBottom>
              <span style={{ color: "gray" }}>Arrears: </span>KSh {0}
            </Typography>
          </Card>
        </Grid>
      </Grid>
      <Button
        variant="contained"
        onClick={() => {
          navigate(`/li/plots/${popupContent.id}`);
        }}
        sx={{ ml: "auto", display: "block", textTransform: "capitalize" }}
        size="small"
      >
        View Map
      </Button>
    </Paper>
  );
};
