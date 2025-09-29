import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Button,
  TextField,
  Card,
  CardContent,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  IconButton,
  Tooltip,
  Chip,
  Grid,
  Avatar,
  Divider,
  Stack,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  LocationOn as LocationIcon,
  Event as EventIcon,
} from "@mui/icons-material";
import Swal from "sweetalert2";

export default function PollingStations() {
  const navigate = useNavigate();
  const [pollingStations, setPollingStations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [total, setTotal] = useState(0);
  const [openViewDialog, setOpenViewDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [openCreateDialog, setOpenCreateDialog] = useState(false);
  const [selectedStation, setSelectedStation] = useState(null);
  const [stationForm, setStationForm] = useState({
    name: "",
    xCoordinate: "",
    yCoordinate: "",
    address: "",
    ward: "",
    constituency: "",
    county: "",
    registeredVoters: 0,
    isActive: true,
  });

  const fetchPollingStations = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `/api/campaign/polling-stations?page=${page + 1}&limit=${rowsPerPage}`,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          setPollingStations(result.data);
          setTotal(result.pagination.total);
        }
      }
    } catch (error) {
      console.error("Error fetching polling stations:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPollingStations();
  }, [page, rowsPerPage]);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleCreateStation = () => {
    setSelectedStation(null);
    setStationForm({
      name: "",
      xCoordinate: "",
      yCoordinate: "",
      address: "",
      ward: "",
      constituency: "",
      county: "",
      registeredVoters: 0,
      isActive: true,
    });
    setOpenCreateDialog(true);
  };

  const handleEditStation = (station) => {
    setSelectedStation(station);
    setStationForm({
      name: station.name || "",
      xCoordinate: station.xCoordinate || "",
      yCoordinate: station.yCoordinate || "",
      address: station.address || "",
      ward: station.ward || "",
      constituency: station.constituency || "",
      county: station.county || "",
      registeredVoters: station.registeredVoters || 0,
      isActive: station.isActive !== undefined ? station.isActive : true,
    });
    setOpenEditDialog(true);
  };

  const handleViewStation = (station) => {
    navigate(`/polling-stations/${station.id}`);
  };

  const handleCreateNewStation = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/campaign/polling-stations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(stationForm),
      });

      const result = await response.json();
      if (response.ok && result.success) {
        setOpenCreateDialog(false);
        fetchPollingStations();
        Swal.fire({
          icon: "success",
          title: "Success!",
          text: "Polling station created successfully!",
          timer: 1500,
          showConfirmButton: false,
          customClass: {
            container: "swal-z-index-fix",
          },
          didOpen: () => {
            const swalContainer = document.querySelector(".swal-z-index-fix");
            if (swalContainer) {
              swalContainer.style.zIndex = "9999";
            }
          },
        });
      } else {
        throw new Error(result.message || "Failed to create polling station");
      }
    } catch (error) {
      console.error("Error creating polling station:", error);
      Swal.fire({
        icon: "error",
        title: "Error!",
        text: error.message || "Failed to create polling station",
        customClass: {
          container: "swal-z-index-fix",
        },
        didOpen: () => {
          const swalContainer = document.querySelector(".swal-z-index-fix");
          if (swalContainer) {
            swalContainer.style.zIndex = "9999";
          }
        },
      });
    }
  };

  const handleUpdateStation = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `/api/campaign/polling-stations/${selectedStation.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(stationForm),
        }
      );

      const result = await response.json();
      if (response.ok && result.success) {
        setOpenEditDialog(false);
        fetchPollingStations();
        Swal.fire({
          icon: "success",
          title: "Success!",
          text: "Polling station updated successfully!",
          timer: 1500,
          showConfirmButton: false,
          customClass: {
            container: "swal-z-index-fix",
          },
          didOpen: () => {
            const swalContainer = document.querySelector(".swal-z-index-fix");
            if (swalContainer) {
              swalContainer.style.zIndex = "9999";
            }
          },
        });
      } else {
        throw new Error(result.message || "Failed to update polling station");
      }
    } catch (error) {
      console.error("Error updating polling station:", error);
      Swal.fire({
        icon: "error",
        title: "Error!",
        text: error.message || "Failed to update polling station",
        customClass: {
          container: "swal-z-index-fix",
        },
        didOpen: () => {
          const swalContainer = document.querySelector(".swal-z-index-fix");
          if (swalContainer) {
            swalContainer.style.zIndex = "9999";
          }
        },
      });
    }
  };

  const handleDeleteStation = async (station) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: `You won't be able to revert this! This will delete ${station.name}`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
      customClass: {
        container: "swal-z-index-fix",
      },
      didOpen: () => {
        const swalContainer = document.querySelector(".swal-z-index-fix");
        if (swalContainer) {
          swalContainer.style.zIndex = "9999";
        }
      },
    });

    if (result.isConfirmed) {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch(
          `/api/campaign/polling-stations/${station.id}`,
          {
            method: "DELETE",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const deleteResult = await response.json();
        if (response.ok && deleteResult.success) {
          fetchPollingStations();
          Swal.fire({
            icon: "success",
            title: "Deleted!",
            text: "Polling station has been deleted.",
            timer: 1500,
            showConfirmButton: false,
            customClass: {
              container: "swal-z-index-fix",
            },
            didOpen: () => {
              const swalContainer = document.querySelector(".swal-z-index-fix");
              if (swalContainer) {
                swalContainer.style.zIndex = "9999";
              }
            },
          });
        } else {
          throw new Error(
            deleteResult.message || "Failed to delete polling station"
          );
        }
      } catch (error) {
        console.error("Error deleting polling station:", error);
        Swal.fire({
          icon: "error",
          title: "Error!",
          text: error.message || "Failed to delete polling station",
          customClass: {
            container: "swal-z-index-fix",
          },
          didOpen: () => {
            const swalContainer = document.querySelector(".swal-z-index-fix");
            if (swalContainer) {
              swalContainer.style.zIndex = "9999";
            }
          },
        });
      }
    }
  };

  return (
    <Box
      sx={{
        background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
        minHeight: "100vh",
      }}
    >
      <Paper
        elevation={0}
        sx={{
          borderRadius: 0,
          overflow: "hidden",
          background: "rgba(255, 255, 255, 0.95)",
          backdropFilter: "blur(10px)",
          border: "none",
          boxShadow: "none",
          minHeight: "100vh",
        }}
      >
        {/* Header Section */}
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
            flexDirection={{ xs: "column", sm: "row" }} // Stack on mobile
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            gap={{ xs: 2, sm: 0 }} // Add gap on mobile
            position="relative"
            zIndex={1}
          >
            <Box>
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 800,
                  mb: 1,
                  textShadow: "0 2px 4px rgba(0,0,0,0.3)",
                  fontSize: { xs: "1.5rem", sm: "2rem", md: "2.125rem" }, // Responsive font size
                }}
              >
                Polling Stations Management
              </Typography>
              <Typography variant="body1" sx={{ opacity: 0.9 }}>
                Create and manage polling stations
              </Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleCreateStation}
              sx={{
                background: "rgba(255, 255, 255, 0.2)",
                color: "white",
                border: "2px solid rgba(255, 255, 255, 0.3)",
                borderRadius: 3,
                px: { xs: 2, sm: 3 }, // Less padding on mobile
                py: 1.5,
                fontWeight: 700,
                textTransform: "none",
                fontSize: { xs: "0.875rem", sm: "1rem" }, // Smaller font on mobile
                width: { xs: "100%", sm: "auto" }, // Full width on mobile
                "&:hover": {
                  background: "rgba(255, 255, 255, 0.3)",
                  border: "2px solid rgba(255, 255, 255, 0.5)",
                  transform: "translateY(-2px)",
                  boxShadow: "0 8px 25px rgba(0, 0, 0, 0.2)",
                },
                "&:active": {
                  transform: "translateY(0px)",
                },
              }}
            >
              Create New Station
            </Button>
          </Box>
        </Box>

        {/* Content Section */}
        <Box sx={{ p: { xs: 1, sm: 2, md: 3 } }}>
          {" "}
          {/* Responsive padding */}
          {/* Table */}
          <TableContainer
            sx={{
              borderRadius: 3,
              overflowX: "auto", // Enable horizontal scrolling on mobile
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
            <Table sx={{ minWidth: 700 }}>
              {" "}
              {/* Set minimum width for table */}
              <TableHead>
                <TableRow
                  sx={{
                    background:
                      "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                    "& .MuiTableCell-head": {
                      color: "white",
                      fontWeight: 700,
                      fontSize: { xs: "0.8rem", sm: "0.95rem" }, // Smaller font on mobile
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                      border: "none",
                      whiteSpace: "nowrap", // Prevent text wrapping in headers
                    },
                  }}
                >
                  <TableCell>No.</TableCell>
                  <TableCell>Name</TableCell>
                  <TableCell>County</TableCell>
                  <TableCell>Constituency</TableCell>
                  <TableCell>Ward</TableCell>
                  <TableCell>Registered Voters</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {pollingStations.map((station, index) => (
                  <TableRow
                    key={station.id}
                    hover
                    sx={{
                      "&:nth-of-type(odd)": {
                        backgroundColor: "rgba(102, 126, 234, 0.02)",
                      },
                      "&:hover": {
                        backgroundColor: "rgba(102, 126, 234, 0.08)",
                      },
                      "& .MuiTableCell-root": {
                        fontSize: { xs: "0.75rem", sm: "0.875rem" }, // Smaller font on mobile
                        padding: { xs: "8px 4px", sm: "16px" }, // Less padding on mobile
                      },
                    }}
                  >
                    <TableCell>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        fontWeight={500}
                      >
                        {page * rowsPerPage + index + 1}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="subtitle2" fontWeight="600">
                        {station.name}
                      </Typography>
                    </TableCell>
                    <TableCell>{station.county || "-"}</TableCell>
                    <TableCell>{station.constituency || "-"}</TableCell>
                    <TableCell>{station.ward || "-"}</TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight={500}>
                        {station.registeredVoters?.toLocaleString() || 0}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={station.isActive ? "Active" : "Inactive"}
                        color={station.isActive ? "success" : "default"}
                        size="small"
                        sx={{
                          fontWeight: 600,
                          textTransform: "uppercase",
                          letterSpacing: "0.5px",
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: "flex", gap: 1 }}>
                        <Tooltip title="View">
                          <IconButton
                            size="small"
                            onClick={() => handleViewStation(station)}
                            sx={{
                              color: "info.main",
                              "&:hover": {
                                backgroundColor: "rgba(33, 150, 243, 0.1)",
                              },
                            }}
                          >
                            <ViewIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Edit">
                          <IconButton
                            size="small"
                            onClick={() => handleEditStation(station)}
                            sx={{
                              color: "warning.main",
                              "&:hover": {
                                backgroundColor: "rgba(255, 152, 0, 0.1)",
                              },
                            }}
                          >
                            <EditIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete">
                          <IconButton
                            size="small"
                            onClick={() => handleDeleteStation(station)}
                            sx={{
                              color: "error.main",
                              "&:hover": {
                                backgroundColor: "rgba(244, 67, 54, 0.1)",
                              },
                            }}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={total}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            sx={{
              backgroundColor: "rgba(255, 255, 255, 0.8)",
              borderTop: "1px solid rgba(102, 126, 234, 0.1)",
            }}
          />
        </Box>

        {/* View Dialog */}
        <Dialog
          open={openViewDialog}
          onClose={() => {
            setOpenViewDialog(false);
            setSelectedStation(null);
          }}
          maxWidth={{ xs: "xs", sm: "sm" }} // Smaller dialog on mobile
          fullWidth
          sx={{
            "& .MuiDialog-paper": {
              borderRadius: 4,
              boxShadow: "0 20px 40px rgba(0, 0, 0, 0.15)",
              maxHeight: "85vh",
              background: "rgba(255, 255, 255, 0.95)",
              backdropFilter: "blur(10px)",
              border: "1px solid rgba(102, 126, 234, 0.2)",
              overflow: "hidden",
            },
            "& .MuiBackdrop-root": {
              backgroundColor: "rgba(0, 0, 0, 0.5)",
            },
          }}
        >
          <DialogTitle
            sx={{
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              color: "white",
              fontWeight: "bold",
              display: "flex",
              alignItems: "center",
              gap: 2,
              p: 3,
              position: "relative",
              overflow: "hidden",
            }}
          >
            <Box
              sx={{
                position: "absolute",
                top: -20,
                right: -20,
                width: 100,
                height: 100,
                background: "rgba(255, 255, 255, 0.1)",
                borderRadius: "50%",
                zIndex: 0,
              }}
            />
            <Box
              sx={{
                position: "absolute",
                bottom: -15,
                left: -15,
                width: 80,
                height: 80,
                background: "rgba(255, 255, 255, 0.05)",
                borderRadius: "50%",
                zIndex: 0,
              }}
            />
            <LocationIcon
              sx={{ position: "relative", zIndex: 1, fontSize: 28 }}
            />
            <Box sx={{ position: "relative", zIndex: 1 }}>
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 800,
                  textShadow: "0 2px 4px rgba(0,0,0,0.3)",
                }}
              >
                View Polling Station
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9, mt: 0.5 }}>
                Polling station details
              </Typography>
            </Box>
          </DialogTitle>

          <DialogContent sx={{ pt: 2, maxHeight: "70vh", overflowY: "auto" }}>
            {selectedStation && (
              <Box sx={{ mt: 2, mb: 4 }}>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <Card
                      sx={{
                        background:
                          "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                        color: "white",
                      }}
                    >
                      <CardContent>
                        <Typography variant="h6" gutterBottom>
                          Basic Information
                        </Typography>
                        <Stack spacing={2}>
                          <Box>
                            <Typography variant="body2" sx={{ opacity: 0.8 }}>
                              Name
                            </Typography>
                            <Typography variant="h6">
                              {selectedStation.name}
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant="body2" sx={{ opacity: 0.8 }}>
                              Registered Voters
                            </Typography>
                            <Typography variant="h6">
                              {selectedStation.registeredVoters?.toLocaleString() ||
                                0}
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant="body2" sx={{ opacity: 0.8 }}>
                              Status
                            </Typography>
                            <Chip
                              label={
                                selectedStation.isActive ? "Active" : "Inactive"
                              }
                              sx={{
                                bgcolor: "rgba(255,255,255,0.2)",
                                color: "white",
                                "& .MuiChip-label": { color: "white" },
                              }}
                            />
                          </Box>
                        </Stack>
                      </CardContent>
                    </Card>
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <Card
                      sx={{
                        background:
                          "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
                        color: "white",
                      }}
                    >
                      <CardContent>
                        <Typography variant="h6" gutterBottom>
                          Location Details
                        </Typography>
                        <Stack spacing={2}>
                          <Box>
                            <Typography variant="body2" sx={{ opacity: 0.8 }}>
                              County
                            </Typography>
                            <Typography variant="h6">
                              {selectedStation.county || "-"}
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant="body2" sx={{ opacity: 0.8 }}>
                              Constituency
                            </Typography>
                            <Typography variant="h6">
                              {selectedStation.constituency || "-"}
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant="body2" sx={{ opacity: 0.8 }}>
                              Ward
                            </Typography>
                            <Typography variant="h6">
                              {selectedStation.ward || "-"}
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant="body2" sx={{ opacity: 0.8 }}>
                              Coordinates
                            </Typography>
                            <Typography variant="h6">
                              {selectedStation.xCoordinate &&
                              selectedStation.yCoordinate
                                ? `${selectedStation.yCoordinate}, ${selectedStation.xCoordinate}`
                                : "-"}
                            </Typography>
                          </Box>
                        </Stack>
                      </CardContent>
                    </Card>
                  </Grid>

                  {selectedStation.address && (
                    <Grid item xs={12}>
                      <Card
                        sx={{
                          background:
                            "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
                          color: "white",
                        }}
                      >
                        <CardContent>
                          <Typography variant="h6" gutterBottom>
                            Address
                          </Typography>
                          <Typography variant="body1">
                            {selectedStation.address}
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                  )}

                  {selectedStation.assignedAdmin && (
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
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 2,
                            }}
                          >
                            <Avatar sx={{ bgcolor: "rgba(255,255,255,0.2)" }}>
                              {selectedStation.assignedAdmin.name.charAt(0)}
                            </Avatar>
                            <Box>
                              <Typography variant="h6">
                                {selectedStation.assignedAdmin.name}
                              </Typography>
                              <Typography variant="body2" sx={{ opacity: 0.8 }}>
                                {selectedStation.assignedAdmin.email}
                              </Typography>
                            </Box>
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  )}
                </Grid>
              </Box>
            )}
          </DialogContent>

          <DialogActions
            sx={{ p: 3, gap: 2, backgroundColor: "rgba(248, 249, 250, 0.8)" }}
          >
            <Button
              onClick={() => {
                setOpenViewDialog(false);
                setSelectedStation(null);
              }}
              variant="outlined"
              sx={{
                borderRadius: 3,
                px: 4,
                py: 1.5,
                fontWeight: 600,
                textTransform: "none",
                borderColor: "rgba(102, 126, 234, 0.3)",
                color: "#666",
                "&:hover": {
                  borderColor: "rgba(102, 126, 234, 0.5)",
                  backgroundColor: "rgba(102, 126, 234, 0.05)",
                },
              }}
            >
              Close
            </Button>
          </DialogActions>
        </Dialog>

        {/* Create/Edit Dialog */}
        <Dialog
          open={openEditDialog || openCreateDialog}
          onClose={() => {
            setOpenEditDialog(false);
            setOpenCreateDialog(false);
            setSelectedStation(null);
          }}
          maxWidth="xs"
          fullWidth
          sx={{
            "& .MuiDialog-paper": {
              borderRadius: 4,
              boxShadow: "0 20px 40px rgba(0, 0, 0, 0.15)",
              maxHeight: "85vh",
              background: "rgba(255, 255, 255, 0.95)",
              backdropFilter: "blur(10px)",
              border: "1px solid rgba(102, 126, 234, 0.2)",
              overflow: "hidden",
            },
            "& .MuiBackdrop-root": {
              backgroundColor: "rgba(0, 0, 0, 0.5)",
            },
          }}
        >
          <DialogTitle
            sx={{
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              color: "white",
              fontWeight: "bold",
              display: "flex",
              alignItems: "center",
              gap: 2,
              p: 3,
              position: "relative",
              overflow: "hidden",
            }}
          >
            <Box
              sx={{
                position: "absolute",
                top: -20,
                right: -20,
                width: 100,
                height: 100,
                background: "rgba(255, 255, 255, 0.1)",
                borderRadius: "50%",
                zIndex: 0,
              }}
            />
            <Box
              sx={{
                position: "absolute",
                bottom: -15,
                left: -15,
                width: 80,
                height: 80,
                background: "rgba(255, 255, 255, 0.05)",
                borderRadius: "50%",
                zIndex: 0,
              }}
            />
            <LocationIcon
              sx={{ position: "relative", zIndex: 1, fontSize: 28 }}
            />
            <Box sx={{ position: "relative", zIndex: 1 }}>
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 800,
                  textShadow: "0 2px 4px rgba(0,0,0,0.3)",
                }}
              >
                {selectedStation
                  ? "Edit Polling Station"
                  : "Create New Polling Station"}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9, mt: 0.5 }}>
                {selectedStation
                  ? "Update polling station information"
                  : "Add a new polling station to the system"}
              </Typography>
            </Box>
          </DialogTitle>

          <DialogContent sx={{ pt: 2, maxHeight: "70vh", overflowY: "auto" }}>
            {/* Create/Edit Mode */}
            <Box sx={{ mt: 1, mb: 2 }}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Station Name"
                    value={stationForm.name}
                    onChange={(e) =>
                      setStationForm({
                        ...stationForm,
                        name: e.target.value,
                      })
                    }
                    variant="outlined"
                    size="small"
                    required
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: 2,
                      },
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Registered Voters"
                    type="number"
                    value={stationForm.registeredVoters}
                    onChange={(e) =>
                      setStationForm({
                        ...stationForm,
                        registeredVoters: parseInt(e.target.value) || 0,
                      })
                    }
                    variant="outlined"
                    size="small"
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: 2,
                      },
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="X Coordinate (Longitude)"
                    type="number"
                    value={stationForm.xCoordinate}
                    onChange={(e) =>
                      setStationForm({
                        ...stationForm,
                        xCoordinate: e.target.value,
                      })
                    }
                    variant="outlined"
                    size="small"
                    required
                    inputProps={{ step: "any" }}
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: 2,
                      },
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Y Coordinate (Latitude)"
                    type="number"
                    value={stationForm.yCoordinate}
                    onChange={(e) =>
                      setStationForm({
                        ...stationForm,
                        yCoordinate: e.target.value,
                      })
                    }
                    variant="outlined"
                    size="small"
                    required
                    inputProps={{ step: "any" }}
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: 2,
                      },
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="County"
                    value={stationForm.county}
                    onChange={(e) =>
                      setStationForm({
                        ...stationForm,
                        county: e.target.value,
                      })
                    }
                    variant="outlined"
                    size="small"
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: 2,
                      },
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Constituency"
                    value={stationForm.constituency}
                    onChange={(e) =>
                      setStationForm({
                        ...stationForm,
                        constituency: e.target.value,
                      })
                    }
                    variant="outlined"
                    size="small"
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: 2,
                      },
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>

                  <TextField
                    fullWidth
                    label="Ward"
                    value={stationForm.ward}
                    onChange={(e) =>
                      setStationForm({
                        ...stationForm,
                        ward: e.target.value,
                      })
                    }
                    variant="outlined"
                    size="small"
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: 2,
                      },
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Status</InputLabel>
                    <Select
                      value={stationForm.isActive}
                      onChange={(e) =>
                        setStationForm({
                          ...stationForm,
                          isActive: e.target.value,
                        })
                      }
                      label="Status"
                      sx={{
                        borderRadius: 2,
                      }}
                    >
                      <MenuItem value={true}>Active</MenuItem>
                      <MenuItem value={false}>Inactive</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Address"
                    value={stationForm.address}
                    onChange={(e) =>
                      setStationForm({
                        ...stationForm,
                        address: e.target.value,
                      })
                    }
                    variant="outlined"
                    size="small"
                    multiline
                    rows={2}
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: 2,
                      },
                    }}
                  />
                </Grid>
              </Grid>
            </Box>
          </DialogContent>

          <DialogActions
            sx={{ p: 3, gap: 2, backgroundColor: "rgba(248, 249, 250, 0.8)" }}
          >
            <Button
              onClick={() => {
                setOpenEditDialog(false);
                setOpenCreateDialog(false);
                setSelectedStation(null);
              }}
              variant="outlined"
              sx={{
                borderRadius: 3,
                px: 4,
                py: 1.5,
                fontWeight: 600,
                textTransform: "none",
                borderColor: "rgba(102, 126, 234, 0.3)",
                color: "#666",
                "&:hover": {
                  borderColor: "rgba(102, 126, 234, 0.5)",
                  backgroundColor: "rgba(102, 126, 234, 0.05)",
                },
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={
                selectedStation ? handleUpdateStation : handleCreateNewStation
              }
              variant="contained"
              disabled={
                !stationForm.name ||
                !stationForm.xCoordinate ||
                !stationForm.yCoordinate
              }
              sx={{
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                borderRadius: 3,
                px: 4,
                py: 1.5,
                fontWeight: 700,
                textTransform: "none",
                fontSize: "1rem",
                "&:hover": {
                  background:
                    "linear-gradient(135deg, #764ba2 0%, #667eea 100%)",
                  transform: "translateY(-2px)",
                  boxShadow: "0 8px 25px rgba(102, 126, 234, 0.4)",
                },
                "&:active": {
                  transform: "translateY(0px)",
                },
                "&:disabled": {
                  background: "#e0e0e0",
                  color: "#999",
                  transform: "none",
                  boxShadow: "none",
                },
              }}
            >
              {selectedStation
                ? "Update Polling Station"
                : "Create Polling Station"}
            </Button>
          </DialogActions>
        </Dialog>
      </Paper>
    </Box>
  );
}
