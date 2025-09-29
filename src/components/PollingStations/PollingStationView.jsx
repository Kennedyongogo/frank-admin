import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  Chip,
  Avatar,
  Stack,
  Divider,
  CircularProgress,
  Alert,
  Container,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TablePagination,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import {
  ArrowBack as ArrowBackIcon,
  LocationOn as LocationIcon,
  People as PeopleIcon,
  Description as DescriptionIcon,
  Map as MapIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  OpenInNew as OpenInNewIcon,
  CalendarToday as CalendarIcon,
} from "@mui/icons-material";

const PollingStationView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [station, setStation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tabValue, setTabValue] = useState(0);

  // Supporters state
  const [supporters, setSupporters] = useState([]);
  const [supportersLoading, setSupportersLoading] = useState(false);
  const [supportersError, setSupportersError] = useState(null);
  const [supportersPage, setSupportersPage] = useState(0);
  const [supportersRowsPerPage, setSupportersRowsPerPage] = useState(10);
  const [supportersTotal, setSupportersTotal] = useState(0);
  const [supporterTypeFilter, setSupporterTypeFilter] = useState("");

  useEffect(() => {
    fetchStation();
  }, [id]);

  useEffect(() => {
    if (station && tabValue === 1) {
      fetchSupporters();
    }
  }, [
    station,
    tabValue,
    supportersPage,
    supportersRowsPerPage,
    supporterTypeFilter,
  ]);

  const fetchStation = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem("token");

      if (!token) {
        setError("No authentication token found. Please login again.");
        return;
      }

      const response = await fetch(`/api/campaign/polling-stations/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setStation(result.data);
      } else {
        setError(result.message || "Failed to fetch polling station details");
      }
    } catch (err) {
      setError("Failed to fetch polling station details");
      console.error("Error fetching polling station:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSupporters = async () => {
    try {
      setSupportersLoading(true);
      setSupportersError(null);
      const token = localStorage.getItem("token");

      if (!token) {
        setSupportersError(
          "No authentication token found. Please login again."
        );
        return;
      }

      const params = new URLSearchParams({
        page: supportersPage + 1,
        limit: supportersRowsPerPage,
      });

      if (supporterTypeFilter) {
        params.append("supporterType", supporterTypeFilter);
      }

      const response = await fetch(
        `/api/campaign/supporters/polling-station/${id}?${params}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (response.ok && result.success) {
        setSupporters(result.data);
        setSupportersTotal(result.pagination.total);
      } else {
        setSupportersError(result.message || "Failed to fetch supporters");
      }
    } catch (err) {
      setSupportersError("Failed to fetch supporters");
      console.error("Error fetching supporters:", err);
    } finally {
      setSupportersLoading(false);
    }
  };

  const handleViewOnMap = () => {
    if (station?.xCoordinate && station?.yCoordinate) {
      // Navigate to campaign map with coordinates as state
      navigate("/map", {
        state: {
          centerCoordinates: [
            parseFloat(station.xCoordinate),
            parseFloat(station.yCoordinate),
          ],
          stationId: station.id,
          stationName: station.name,
        },
      });
    }
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleSupportersPageChange = (event, newPage) => {
    setSupportersPage(newPage);
  };

  const handleSupportersRowsPerPageChange = (event) => {
    setSupportersRowsPerPage(parseInt(event.target.value, 10));
    setSupportersPage(0);
  };

  const handleSupporterTypeFilterChange = (event) => {
    setSupporterTypeFilter(event.target.value);
    setSupportersPage(0);
  };

  // Tab Panel Component
  const TabPanel = ({ children, value, index, ...other }) => {
    return (
      <div
        role="tabpanel"
        hidden={value !== index}
        id={`tabpanel-${index}`}
        aria-labelledby={`tab-${index}`}
        {...other}
      >
        {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
      </div>
    );
  };

  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        height="50vh"
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate("/polling-stations")}
        >
          Back to Polling Stations
        </Button>
      </Container>
    );
  }

  if (!station) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Alert severity="warning" sx={{ mb: 2 }}>
          Polling station not found
        </Alert>
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate("/polling-stations")}
        >
          Back to Polling Stations
        </Button>
      </Container>
    );
  }

  return (
    <Box
      sx={{
        background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
        minHeight: "100vh",
        py: 3,
      }}
    >
      <Container maxWidth="lg" sx={{ px: 0 }}>
        {/* Header */}
        <Box
          sx={{
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            p: 3,
            color: "white",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              position: "absolute",
              top: -50,
              right: -50,
              width: 200,
              height: 200,
              background: "rgba(255, 255, 255, 0.1)",
              borderRadius: "50%",
              zIndex: 0,
            }}
          />
          <Box
            sx={{
              position: "absolute",
              bottom: -30,
              left: -30,
              width: 150,
              height: 150,
              background: "rgba(255, 255, 255, 0.05)",
              borderRadius: "50%",
              zIndex: 0,
            }}
          />
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            position="relative"
            zIndex={1}
          >
            <Box display="flex" alignItems="center" gap={2}>
              <Button
                variant="outlined"
                startIcon={<ArrowBackIcon />}
                onClick={() => navigate("/polling-stations")}
                sx={{
                  color: "white",
                  borderColor: "rgba(255, 255, 255, 0.3)",
                  "&:hover": {
                    borderColor: "rgba(255, 255, 255, 0.5)",
                    backgroundColor: "rgba(255, 255, 255, 0.1)",
                  },
                }}
              >
                Back
              </Button>
              <Box>
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 800,
                    mb: 1,
                    textShadow: "0 2px 4px rgba(0,0,0,0.3)",
                  }}
                >
                  {station.name}
                </Typography>
                <Typography variant="body1" sx={{ opacity: 0.9 }}>
                  Polling Station Details
                </Typography>
              </Box>
            </Box>
          </Box>
        </Box>

        {/* Tabs */}
        <Box sx={{ borderBottom: 1, borderColor: "divider", bgcolor: "white" }}>
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            aria-label="polling station tabs"
            sx={{
              "& .MuiTab-root": {
                textTransform: "none",
                fontWeight: 600,
                fontSize: "1rem",
              },
            }}
          >
            <Tab label="Polling Station" />
            <Tab label="Supporters" />
          </Tabs>
        </Box>

        {/* Tab Content */}
        <TabPanel value={tabValue} index={0}>
          <Grid container spacing={3}>
            {/* Basic Information */}
            <Grid item xs={12} md={6}>
              <Card
                sx={{
                  background:
                    "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  color: "white",
                  height: "100%",
                }}
              >
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Basic Information
                  </Typography>
                  <Stack spacing={2}>
                    <Box display="flex" alignItems="center" gap={1}>
                      <LocationIcon />
                      <Box>
                        <Typography variant="body2" sx={{ opacity: 0.8 }}>
                          Station Name
                        </Typography>
                        <Typography variant="body1">{station.name}</Typography>
                      </Box>
                    </Box>
                    <Box display="flex" alignItems="center" gap={1}>
                      <PeopleIcon />
                      <Box>
                        <Typography variant="body2" sx={{ opacity: 0.8 }}>
                          Registered Voters
                        </Typography>
                        <Typography variant="body1">
                          {station.registeredVoters?.toLocaleString() || 0}
                        </Typography>
                      </Box>
                    </Box>
                    <Box display="flex" alignItems="center" gap={1}>
                      {station.isActive ? <CheckCircleIcon /> : <CancelIcon />}
                      <Box>
                        <Typography variant="body2" sx={{ opacity: 0.8 }}>
                          Status
                        </Typography>
                        <Chip
                          label={station.isActive ? "Active" : "Inactive"}
                          color={station.isActive ? "success" : "default"}
                          size="small"
                          sx={{
                            mt: 0.5,
                            bgcolor: "rgba(255, 255, 255, 0.2)",
                            color: "white",
                            "& .MuiChip-label": { color: "white" },
                          }}
                        />
                      </Box>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>

            {/* Location Information */}
            <Grid item xs={12} md={6}>
              <Card
                sx={{
                  background:
                    "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
                  color: "white",
                  height: "100%",
                }}
              >
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Location Information
                  </Typography>
                  <Stack spacing={2}>
                    <Box display="flex" alignItems="center" gap={1}>
                      <MapIcon />
                      <Box>
                        <Typography variant="body2" sx={{ opacity: 0.8 }}>
                          County
                        </Typography>
                        <Typography variant="body1">
                          {station.county || "Not specified"}
                        </Typography>
                      </Box>
                    </Box>
                    <Box display="flex" alignItems="center" gap={1}>
                      <MapIcon />
                      <Box>
                        <Typography variant="body2" sx={{ opacity: 0.8 }}>
                          Constituency
                        </Typography>
                        <Typography variant="body1">
                          {station.constituency || "Not specified"}
                        </Typography>
                      </Box>
                    </Box>
                    <Box display="flex" alignItems="center" gap={1}>
                      <MapIcon />
                      <Box>
                        <Typography variant="body2" sx={{ opacity: 0.8 }}>
                          Ward
                        </Typography>
                        <Typography variant="body1">
                          {station.ward || "Not specified"}
                        </Typography>
                      </Box>
                    </Box>
                    <Box display="flex" alignItems="center" gap={1}>
                      <MapIcon />
                      <Box flexGrow={1}>
                        <Typography variant="body2" sx={{ opacity: 0.8 }}>
                          Coordinates
                        </Typography>
                        <Typography variant="body1">
                          {station.xCoordinate && station.yCoordinate
                            ? `${station.yCoordinate}, ${station.xCoordinate}`
                            : "Not specified"}
                        </Typography>
                      </Box>
                      {station.xCoordinate && station.yCoordinate && (
                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<OpenInNewIcon />}
                          onClick={handleViewOnMap}
                          sx={{
                            minWidth: "auto",
                            px: 2,
                            py: 0.5,
                            fontSize: "0.75rem",
                            textTransform: "none",
                            borderColor: "#4caf50",
                            color: "#4caf50",
                            "&:hover": {
                              backgroundColor: "#e8f5e8",
                              borderColor: "#388e3c",
                            },
                          }}
                        >
                          View on Map
                        </Button>
                      )}
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>

            {/* Address */}
            {station.address && (
              <Grid item xs={12}>
                <Card
                  sx={{
                    background:
                      "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
                    color: "white",
                  }}
                >
                  <CardContent>
                    <Box display="flex" alignItems="center" gap={1} mb={2}>
                      <LocationIcon />
                      <Typography variant="h6">Address</Typography>
                    </Box>
                    <Typography variant="body1">{station.address}</Typography>
                  </CardContent>
                </Card>
              </Grid>
            )}

            {/* Assigned Admin */}
            {station.assignedAdmin && (
              <Grid item xs={12}>
                <Card
                  sx={{
                    background:
                      "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
                    color: "white",
                  }}
                >
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Assigned Admin
                    </Typography>
                    <Box display="flex" alignItems="center" gap={2}>
                      <Avatar sx={{ bgcolor: "rgba(255, 255, 255, 0.2)" }}>
                        {station.assignedAdmin.name?.charAt(0)}
                      </Avatar>
                      <Box>
                        <Typography variant="h6">
                          {station.assignedAdmin.name}
                        </Typography>
                        <Typography variant="body2" sx={{ opacity: 0.8 }}>
                          {station.assignedAdmin.email}
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            )}

            {/* Created/Updated Info */}
            <Grid item xs={12}>
              <Card
                sx={{
                  background:
                    "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)",
                  color: "white",
                }}
              >
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    System Information
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" sx={{ opacity: 0.8 }}>
                        Created At
                      </Typography>
                      <Typography variant="body1">
                        {station.createdAt
                          ? new Date(station.createdAt).toLocaleDateString(
                              "en-US",
                              {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              }
                            )
                          : "Not available"}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" sx={{ opacity: 0.8 }}>
                        Last Updated
                      </Typography>
                      <Typography variant="body1">
                        {station.updatedAt
                          ? new Date(station.updatedAt).toLocaleDateString(
                              "en-US",
                              {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              }
                            )
                          : "Not available"}
                      </Typography>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Supporters Tab */}
        <TabPanel value={tabValue} index={1}>
          <Box>
            <Box
              display="flex"
              justifyContent="space-between"
              alignItems="center"
              mb={3}
            >
              <Typography variant="h5" sx={{ fontWeight: 600 }}>
                Supporters from {station.name}
              </Typography>
              <FormControl size="small" sx={{ minWidth: 150 }}>
                <InputLabel>Filter by Type</InputLabel>
                <Select
                  value={supporterTypeFilter}
                  label="Filter by Type"
                  onChange={handleSupporterTypeFilterChange}
                >
                  <MenuItem value="">All Types</MenuItem>
                  <MenuItem value="volunteer">Volunteer</MenuItem>
                  <MenuItem value="donor">Donor</MenuItem>
                  <MenuItem value="advocate">Advocate</MenuItem>
                  <MenuItem value="organizer">Organizer</MenuItem>
                </Select>
              </FormControl>
            </Box>

            {supportersLoading ? (
              <Box display="flex" justifyContent="center" py={4}>
                <CircularProgress />
              </Box>
            ) : supportersError ? (
              <Alert severity="error" sx={{ mb: 2 }}>
                {supportersError}
              </Alert>
            ) : supporters.length > 0 ? (
              <TableContainer
                sx={{
                  borderRadius: 3,
                  overflowX: "auto",
                  backgroundColor: "rgba(255, 255, 255, 0.8)",
                  border: "1px solid rgba(102, 126, 234, 0.1)",
                  "&::-webkit-scrollbar": {
                    height: 8,
                  },
                  "&::-webkit-scrollbar-track": {
                    backgroundColor: "rgba(102, 126, 234, 0.1)",
                    borderRadius: 4,
                  },
                  "&::-webkit-scrollbar-thumb": {
                    backgroundColor: "rgba(102, 126, 234, 0.3)",
                    borderRadius: 4,
                    "&:hover": {
                      backgroundColor: "rgba(102, 126, 234, 0.5)",
                    },
                  },
                }}
              >
                <Table sx={{ minWidth: 600 }}>
                  <TableHead>
                    <TableRow
                      sx={{
                        background:
                          "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                        "& .MuiTableCell-head": {
                          color: "white",
                          fontWeight: 700,
                          fontSize: { xs: "0.8rem", sm: "0.95rem" },
                          textTransform: "uppercase",
                          letterSpacing: "0.5px",
                          border: "none",
                          whiteSpace: "nowrap",
                        },
                      }}
                    >
                      <TableCell>No</TableCell>
                      <TableCell>Name</TableCell>
                      <TableCell>Phone</TableCell>
                      <TableCell>Type</TableCell>
                      <TableCell>Added Date</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {supporters.map((supporter, idx) => (
                      <TableRow
                        key={supporter.id}
                        sx={{
                          "&:nth-of-type(even)": {
                            backgroundColor: "rgba(102, 126, 234, 0.02)",
                          },
                          "&:hover": {
                            backgroundColor: "rgba(102, 126, 234, 0.08)",
                            transform: { xs: "none", sm: "scale(1.01)" },
                          },
                          transition: "all 0.2s ease",
                          cursor: "pointer",
                          "& .MuiTableCell-root": {
                            fontSize: { xs: "0.75rem", sm: "0.875rem" },
                            padding: { xs: "8px 4px", sm: "16px" },
                          },
                        }}
                      >
                        <TableCell>
                          <Typography
                            variant="body2"
                            sx={{ color: "#7f8c8d", fontWeight: 600 }}
                          >
                            {supportersPage * supportersRowsPerPage + idx + 1}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Box display="flex" alignItems="center" gap={2}>
                            <Avatar
                              sx={{
                                bgcolor: "primary.main",
                                width: 32,
                                height: 32,
                                fontSize: "0.875rem",
                                fontWeight: 600,
                              }}
                            >
                              {supporter.name.charAt(0).toUpperCase()}
                            </Avatar>
                            <Typography
                              variant="body2"
                              fontWeight="600"
                              sx={{ color: "#2c3e50" }}
                            >
                              {supporter.name}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Box display="flex" alignItems="center" gap={1}>
                            <PeopleIcon
                              sx={{ color: "#9b59b6", fontSize: 18 }}
                            />
                            <Typography
                              variant="body2"
                              sx={{ color: "#7f8c8d" }}
                            >
                              {supporter.phone}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={supporter.supporterType}
                            color="primary"
                            size="small"
                            variant="outlined"
                            sx={{
                              textTransform: "capitalize",
                              fontWeight: 600,
                              borderRadius: 2,
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <Box display="flex" alignItems="center" gap={1}>
                            <CalendarIcon
                              sx={{ color: "#3498db", fontSize: 18 }}
                            />
                            <Typography
                              variant="body2"
                              sx={{ color: "#7f8c8d" }}
                            >
                              {new Date(
                                supporter.createdAt
                              ).toLocaleDateString()}
                            </Typography>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <TablePagination
                  rowsPerPageOptions={[5, 10, 25, 50]}
                  component="div"
                  count={supportersTotal}
                  rowsPerPage={supportersRowsPerPage}
                  page={supportersPage}
                  onPageChange={handleSupportersPageChange}
                  onRowsPerPageChange={handleSupportersRowsPerPageChange}
                  sx={{
                    backgroundColor: "rgba(255, 255, 255, 0.9)",
                    borderTop: "1px solid rgba(102, 126, 234, 0.1)",
                  }}
                />
              </TableContainer>
            ) : (
              <Card
                sx={{
                  background:
                    "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
                  color: "white",
                  p: 4,
                  textAlign: "center",
                }}
              >
                <PeopleIcon sx={{ fontSize: 64, mb: 2, opacity: 0.8 }} />
                <Typography variant="h6" gutterBottom>
                  No Supporters
                </Typography>
                <Typography variant="body1" sx={{ opacity: 0.9 }}>
                  This polling station doesn't have any supporters yet.
                </Typography>
              </Card>
            )}
          </Box>
        </TabPanel>
      </Container>
    </Box>
  );
};

export default PollingStationView;
