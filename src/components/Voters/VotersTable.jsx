import React, { useState, useEffect } from "react";
import * as XLSX from "xlsx";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stack,
  Divider,
  CircularProgress,
  Alert,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Tooltip,
  FormControlLabel,
  Switch,
  Avatar,
  InputAdornment,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Visibility as ViewIcon,
  Visibility as Visibility,
  VisibilityOff as VisibilityOff,
  AdminPanelSettings as AdminIcon,
  Close as CloseIcon,
  Upload as UploadIcon,
  CheckCircle as ActiveIcon,
  Cancel as InactiveIcon,
  LocationOn as LocationIcon,
  HowToVote as VoterIcon,
} from "@mui/icons-material";
import { useTheme } from "@mui/material/styles";
import Swal from "sweetalert2";

const VotersTable = () => {
  const theme = useTheme();
  const [voters, setVoters] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [openViewDialog, setOpenViewDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [openCreateDialog, setOpenCreateDialog] = useState(false);
  const [selectedVoter, setSelectedVoter] = useState(null);
  const [filter, setFilter] = useState("all");
  const [showPassword, setShowPassword] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalVoters, setTotalVoters] = useState(0);
  const [pollingStations, setPollingStations] = useState([]);
  const [loadingStations, setLoadingStations] = useState(false);
  const [openUploadDialog, setOpenUploadDialog] = useState(false);
  const [selectedPollingStation, setSelectedPollingStation] = useState("");
  const [uploadFile, setUploadFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadResults, setUploadResults] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [voterForm, setVoterForm] = useState({
    voterNumber: "",
    name: "",
    idNumber: "",
    pollingStationId: "",
    isActive: true,
  });

  useEffect(() => {
    fetchVoters();
    fetchPollingStations();
  }, [page, rowsPerPage, filter]);

  const fetchVoters = async () => {
    let response;
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem("token");

      if (!token) {
        setError("No authentication token found. Please login again.");
        return;
      }

      const queryParams = new URLSearchParams({
        page: (page + 1).toString(),
        limit: rowsPerPage.toString(),
      });

      if (filter !== "all") {
        queryParams.append("pollingStationId", filter);
      }

      response = await fetch(`/api/campaign/voters?${queryParams}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        setVoters(data.data || []);
        setTotalVoters(data.pagination?.total || data.data?.length || 0);
      } else {
        setError(
          "Failed to fetch voters: " + (data.message || "Unknown error")
        );
      }
    } catch (err) {
      console.error("Error fetching voters:", err);
      console.error("Response status:", response?.status);
      console.error("Response headers:", response?.headers);
      setError("Error fetching voters: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchPollingStations = async () => {
    try {
      setLoadingStations(true);
      const token = localStorage.getItem("token");

      if (!token) {
        console.error("No authentication token found");
        return;
      }

      const response = await fetch("/api/campaign/polling-stations", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        setPollingStations(data.data || []);
      } else {
        console.error("Failed to fetch polling stations:", data.message);
      }
    } catch (err) {
      console.error("Error fetching polling stations:", err);
    } finally {
      setLoadingStations(false);
    }
  };

  const getStatusColor = (isActive) => {
    return isActive ? "success" : "error";
  };

  const getInitials = (name) => {
    if (!name) return "V";
    const nameParts = name.trim().split(" ");
    if (nameParts.length >= 2) {
      return `${nameParts[0].charAt(0)}${nameParts[nameParts.length - 1].charAt(
        0
      )}`.toUpperCase();
    }
    return name.charAt(0).toUpperCase();
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setUploadFile(file);
    }
  };

  const parseExcelFile = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: "array" });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet);

          // Map Excel columns to our voter format
          const voters = jsonData.map((row, index) => ({
            voterNumber:
              row["Voter Number"] ||
              row["voterNumber"] ||
              row["VoterNumber"] ||
              row["Voter ID"] ||
              row["voterId"] ||
              row["VoterID"] ||
              "",
            name:
              row["Name"] ||
              row["name"] ||
              row["Full Name"] ||
              row["fullName"] ||
              "",
            idNumber:
              row["ID Number"] ||
              row["idNumber"] ||
              row["IDNumber"] ||
              row["National ID"] ||
              "",
            pollingStationId: selectedPollingStation,
            isActive: row["Active"] !== undefined ? row["Active"] : true,
            rowNumber: index + 2, // +2 because Excel is 1-indexed and we skip header
          }));

          resolve(voters);
        } catch (error) {
          reject(error);
        }
      };
      reader.onerror = reject;
      reader.readAsArrayBuffer(file);
    });
  };

  const handleBulkUpload = async () => {
    if (!uploadFile || !selectedPollingStation) {
      Swal.fire({
        title: "Missing Information",
        text: "Please select a polling station and upload an Excel file.",
        icon: "warning",
      });
      return;
    }

    try {
      setUploading(true);
      setUploadResults(null);

      // Parse Excel file
      const voters = await parseExcelFile(uploadFile);

      if (voters.length === 0) {
        Swal.fire({
          title: "No Data",
          text: "No voter data found in the Excel file.",
          icon: "warning",
        });
        return;
      }

      // Validate required fields
      const invalidRows = voters.filter(
        (voter) => !voter.voterNumber || !voter.name
      );
      if (invalidRows.length > 0) {
        Swal.fire({
          title: "Validation Error",
          text: `Found ${invalidRows.length} rows with missing required fields (Voter Number or Name). Please check your Excel file.`,
          icon: "error",
        });
        return;
      }

      // Send to backend
      const token = localStorage.getItem("token");
      console.log("Sending voters data:", voters);
      const response = await fetch("/api/campaign/voters/bulk", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ voters }),
      });

      console.log("Response status:", response.status);
      const data = await response.json();
      console.log("Response data:", data);

      if (data.success) {
        setUploadResults({
          success: true,
          total: voters.length,
          created: data.created || 0,
          errors: data.errors || [],
        });

        // Refresh voters list
        fetchVoters();

        Swal.fire({
          title: "Upload Successful",
          text: `Successfully processed ${data.created || 0} out of ${
            voters.length
          } voters.`,
          icon: "success",
        });
      } else {
        setUploadResults({
          success: false,
          error: data.message || "Upload failed",
        });

        Swal.fire({
          title: "Upload Failed",
          text: data.message || "Failed to upload voters. Please try again.",
          icon: "error",
        });
      }
    } catch (error) {
      console.error("Error uploading file:", error);
      setUploadResults({
        success: false,
        error: error.message,
      });

      Swal.fire({
        title: "Upload Error",
        text: "Failed to process the Excel file. Please check the format and try again.",
        icon: "error",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleViewVoter = (voter) => {
    setSelectedVoter(voter);
    setOpenViewDialog(true);
  };

  const handleEditVoter = (voter) => {
    setSelectedVoter(voter);
    setVoterForm({
      voterNumber: voter.voterNumber || "",
      name: voter.name || "",
      idNumber: voter.idNumber || "",
      pollingStationId: voter.pollingStationId || "",
      isActive: voter.isActive !== undefined ? voter.isActive : true,
    });
    setOpenEditDialog(true);
  };

  const handleDeleteVoter = async (voter) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: `Do you want to delete "${voter.name}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      try {
        setIsDeleting(true);
        const token = localStorage.getItem("token");

        if (!token) {
          setError("No authentication token found. Please login again.");
          return;
        }

        const response = await fetch(`/api/campaign/voters/${voter.id}`, {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Failed to delete voter");
        }

        fetchVoters();

        Swal.fire({
          icon: "success",
          title: "Deleted!",
          text: "Voter has been deleted successfully.",
          timer: 1500,
          showConfirmButton: false,
        });
      } catch (err) {
        console.error("Error deleting voter:", err);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Failed to delete voter. Please try again.",
        });
      } finally {
        setIsDeleting(false);
      }
    }
  };

  const handleUpdateVoter = async () => {
    try {
      setIsUpdating(true);
      const token = localStorage.getItem("token");

      if (!token) {
        setError("No authentication token found. Please login again.");
        return;
      }

      const voterData = {
        voterNumber: voterForm.voterNumber,
        name: voterForm.name,
        idNumber: voterForm.idNumber,
        pollingStationId: voterForm.pollingStationId,
        isActive: voterForm.isActive,
      };

      const response = await fetch(`/api/campaign/voters/${selectedVoter.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(voterData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update voter");
      }

      setVoterForm({
        voterNumber: "",
        name: "",
        idNumber: "",
        pollingStationId: "",
        isActive: true,
      });
      setOpenEditDialog(false);
      setSelectedVoter(null);

      fetchVoters();

      Swal.fire({
        icon: "success",
        title: "Updated!",
        text: "Voter has been updated successfully.",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (err) {
      console.error("Error updating voter:", err);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to update voter. Please try again.",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCreateVoter = async () => {
    try {
      setIsCreating(true);
      const token = localStorage.getItem("token");

      if (!token) {
        setError("No authentication token found. Please login again.");
        return;
      }

      const voterData = {
        voterNumber: voterForm.voterNumber,
        name: voterForm.name,
        idNumber: voterForm.idNumber,
        pollingStationId: voterForm.pollingStationId,
        isActive: voterForm.isActive,
      };

      const response = await fetch("/api/campaign/voters", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(voterData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to create voter");
      }

      setVoterForm({
        voterNumber: "",
        name: "",
        idNumber: "",
        pollingStationId: "",
        isActive: true,
      });
      setOpenCreateDialog(false);
      setSelectedVoter(null);

      fetchVoters();

      Swal.fire({
        icon: "success",
        title: "Success!",
        text: "Voter created successfully!",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (err) {
      console.error("Error creating voter:", err);
      Swal.fire({
        icon: "error",
        title: "Error!",
        text: err.message || "Failed to create voter. Please try again.",
      });
    } finally {
      setIsCreating(false);
    }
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
      <Box p={3}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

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
            flexDirection={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            gap={{ xs: 2, sm: 0 }}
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
                  fontSize: { xs: "1.5rem", sm: "2rem", md: "2.125rem" },
                }}
              >
                Voters Management
              </Typography>
              <Typography variant="body1" sx={{ opacity: 0.9 }}>
                Manage voter information and support levels
              </Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => {
                setSelectedVoter(null);
                setShowPassword(false);
                setVoterForm({
                  voterId: "",
                  firstName: "",
                  lastName: "",
                  middleName: "",
                  idNumber: "",
                  phone: "",
                  email: "",
                  address: "",
                  ward: "",
                  constituency: "",
                  county: "",
                  pollingStationId: "",
                  age: "",
                  gender: "male",
                  occupation: "",
                  supportLevel: "unknown",
                  notes: "",
                  isActive: true,
                });
                setOpenCreateDialog(true);
              }}
              sx={{
                background: "linear-gradient(45deg, #FF6B6B, #4ECDC4)",
                borderRadius: 3,
                px: { xs: 2, sm: 4 },
                py: 1.5,
                fontSize: { xs: "0.875rem", sm: "1rem" },
                fontWeight: 600,
                textTransform: "none",
                boxShadow: "0 8px 25px rgba(255, 107, 107, 0.3)",
                width: { xs: "100%", sm: "auto" },
                "&:hover": {
                  background: "linear-gradient(45deg, #FF5252, #26A69A)",
                  transform: "translateY(-2px)",
                  boxShadow: "0 12px 35px rgba(255, 107, 107, 0.4)",
                },
                transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
              }}
            >
              Create New Voter
            </Button>
            <Button
              variant="outlined"
              startIcon={<UploadIcon />}
              onClick={() => setOpenUploadDialog(true)}
              sx={{
                borderColor: "#667eea",
                color: "#667eea",
                borderRadius: 2,
                px: 3,
                py: 1,
                fontWeight: 600,
                textTransform: "none",
                "&:hover": {
                  borderColor: "#5a6fd8",
                  backgroundColor: "rgba(102, 126, 234, 0.1)",
                  transform: "translateY(-1px)",
                },
                transition: "all 0.3s ease",
              }}
            >
              Upload Excel
            </Button>
          </Box>
        </Box>

        {/* Content Section */}
        <Box
          sx={{ p: { xs: 1, sm: 2, md: 3 }, minHeight: "calc(100vh - 200px)" }}
        >
          {/* Filter */}
          <Box mb={3}>
            <FormControl
              sx={{
                minWidth: { xs: "100%", sm: 200 },
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2,
                  backgroundColor: "rgba(255, 255, 255, 0.8)",
                  "&:hover": {
                    backgroundColor: "rgba(255, 255, 255, 0.9)",
                  },
                  "&.Mui-focused": {
                    backgroundColor: "white",
                    boxShadow: "0 0 0 2px rgba(102, 126, 234, 0.2)",
                  },
                },
              }}
            >
              <InputLabel sx={{ color: "#666" }}>
                Filter by Polling Station
              </InputLabel>
              <Select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                label="Filter by Polling Station"
                disabled={loadingStations}
              >
                <MenuItem value="all">All Voters</MenuItem>
                {pollingStations.map((station) => (
                  <MenuItem key={station.id} value={station.id.toString()}>
                    {station.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          {/* Voters Table */}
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
            <Table sx={{ minWidth: 800 }}>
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
                  <TableCell>Polling Station</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                      <CircularProgress sx={{ color: "#667eea" }} />
                    </TableCell>
                  </TableRow>
                ) : error ? (
                  <TableRow>
                    <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                      <Typography color="error" variant="h6">
                        {error}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : voters.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                      <Typography variant="h6" color="text.secondary">
                        No voters found.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  voters.map((voter, idx) => (
                    <TableRow
                      key={voter.id}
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
                      <TableCell sx={{ fontWeight: 600, color: "#667eea" }}>
                        {page * rowsPerPage + idx + 1}
                      </TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={2}>
                          <Avatar
                            sx={{
                              bgcolor: "#667eea",
                              width: 40,
                              height: 40,
                              fontSize: "0.875rem",
                              fontWeight: 600,
                            }}
                          >
                            {getInitials(voter.name)}
                          </Avatar>
                          <Box>
                            <Typography
                              variant="body2"
                              fontWeight="600"
                              sx={{ color: "#2c3e50" }}
                            >
                              {voter.name || "Unknown Voter"}
                            </Typography>
                            <Typography
                              variant="caption"
                              sx={{ color: "#7f8c8d" }}
                            >
                              {voter.voterNumber || "N/A"}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={1}>
                          <Typography variant="body2" sx={{ color: "#7f8c8d" }}>
                            {voter.pollingStation?.name || "N/A"}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box display="flex" gap={0.5}>
                          <Tooltip title="View Voter Details" arrow>
                            <IconButton
                              size="small"
                              onClick={() => handleViewVoter(voter)}
                              sx={{
                                color: "#27ae60",
                                backgroundColor: "rgba(39, 174, 96, 0.1)",
                                "&:hover": {
                                  backgroundColor: "rgba(39, 174, 96, 0.2)",
                                  transform: "scale(1.1)",
                                },
                                transition: "all 0.2s ease",
                                borderRadius: 2,
                              }}
                            >
                              <ViewIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Edit Voter" arrow>
                            <IconButton
                              size="small"
                              onClick={() => handleEditVoter(voter)}
                              sx={{
                                color: "#3498db",
                                backgroundColor: "rgba(52, 152, 219, 0.1)",
                                "&:hover": {
                                  backgroundColor: "rgba(52, 152, 219, 0.2)",
                                  transform: "scale(1.1)",
                                },
                                transition: "all 0.2s ease",
                                borderRadius: 2,
                              }}
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete Voter" arrow>
                            <IconButton
                              size="small"
                              onClick={() => handleDeleteVoter(voter)}
                              sx={{
                                color: "#e74c3c",
                                backgroundColor: "rgba(231, 76, 60, 0.1)",
                                "&:hover": {
                                  backgroundColor: "rgba(231, 76, 60, 0.2)",
                                  transform: "scale(1.1)",
                                },
                                transition: "all 0.2s ease",
                                borderRadius: 2,
                              }}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            component="div"
            count={totalVoters}
            page={page}
            onPageChange={handleChangePage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            rowsPerPageOptions={[5, 10, 25, 50]}
            sx={{
              backgroundColor: "rgba(255, 255, 255, 0.8)",
              borderTop: "1px solid rgba(102, 126, 234, 0.1)",
              "& .MuiTablePagination-toolbar": {
                color: "#667eea",
                fontWeight: 600,
              },
              "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows":
                {
                  color: "#2c3e50",
                  fontWeight: 600,
                },
            }}
          />
        </Box>

        {/* Voter Dialog */}
        <Dialog
          open={openViewDialog || openEditDialog || openCreateDialog}
          onClose={() => {
            setOpenViewDialog(false);
            setOpenEditDialog(false);
            setOpenCreateDialog(false);
            setSelectedVoter(null);
            setShowPassword(false);
            setVoterForm({
              voterId: "",
              firstName: "",
              lastName: "",
              middleName: "",
              idNumber: "",
              phone: "",
              email: "",
              address: "",
              ward: "",
              constituency: "",
              county: "",
              pollingStationId: "",
              age: "",
              gender: "male",
              occupation: "",
              supportLevel: "unknown",
              notes: "",
              isActive: true,
            });
          }}
          maxWidth="sm"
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
            <VoterIcon sx={{ position: "relative", zIndex: 1, fontSize: 28 }} />
            <Box sx={{ position: "relative", zIndex: 1 }}>
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 800,
                  textShadow: "0 2px 4px rgba(0,0,0,0.3)",
                }}
              >
                {openViewDialog
                  ? selectedVoter?.name || "Voter Details"
                  : openEditDialog
                  ? "Edit Voter"
                  : "Create New Voter"}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9, mt: 0.5 }}>
                {openViewDialog
                  ? "View voter information"
                  : openEditDialog
                  ? "Update voter details"
                  : "Add a new voter to the system"}
              </Typography>
            </Box>
          </DialogTitle>
          <DialogContent
            sx={{ p: 3, pt: 3, maxHeight: "35vh", overflowY: "auto" }}
          >
            {openViewDialog ? (
              // View Voter Details
              <Box sx={{ mt: 3 }}>
                <Grid container spacing={1.5} sx={{ mb: 2 }}>
                  <Grid item xs={6}>
                    <Card
                      sx={{
                        background:
                          "linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%)",
                        color: "white",
                        borderRadius: 2,
                        p: 1.5,
                        height: "100%",
                        boxShadow: "0 4px 15px rgba(255, 107, 107, 0.3)",
                      }}
                    >
                      <Box display="flex" alignItems="center" gap={2}>
                        <VoterIcon sx={{ fontSize: 24 }} />
                        <Box>
                          <Typography variant="caption" sx={{ opacity: 0.8 }}>
                            VOTER NUMBER
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 600 }}>
                            {selectedVoter?.voterNumber || "N/A"}
                          </Typography>
                        </Box>
                      </Box>
                    </Card>
                  </Grid>
                  <Grid item xs={6}>
                    <Card
                      sx={{
                        background:
                          "linear-gradient(135deg, #4ecdc4 0%, #44a08d 100%)",
                        color: "white",
                        borderRadius: 2,
                        p: 1.5,
                        height: "100%",
                        boxShadow: "0 4px 15px rgba(78, 205, 196, 0.3)",
                      }}
                    >
                      <Box display="flex" alignItems="center" gap={2}>
                        <LocationIcon sx={{ fontSize: 24 }} />
                        <Box>
                          <Typography variant="caption" sx={{ opacity: 0.8 }}>
                            POLLING STATION
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 600 }}>
                            {selectedVoter?.pollingStation?.name || "N/A"}
                          </Typography>
                        </Box>
                      </Box>
                    </Card>
                  </Grid>
                </Grid>

                <Grid container spacing={1.5} sx={{ mb: 2 }}>
                  <Grid item xs={6}>
                    <Card
                      sx={{
                        background:
                          "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                        color: "white",
                        borderRadius: 2,
                        p: 1.5,
                        height: "100%",
                        boxShadow: "0 4px 15px rgba(102, 126, 234, 0.3)",
                      }}
                    >
                      <Box display="flex" alignItems="center" gap={2}>
                        <PersonIcon sx={{ fontSize: 24 }} />
                        <Box>
                          <Typography variant="caption" sx={{ opacity: 0.8 }}>
                            ID NUMBER
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 600 }}>
                            {selectedVoter?.idNumber || "N/A"}
                          </Typography>
                        </Box>
                      </Box>
                    </Card>
                  </Grid>
                  <Grid item xs={6}>
                    <Card
                      sx={{
                        background: selectedVoter?.isActive
                          ? "linear-gradient(135deg, #4caf50 0%, #45a049 100%)"
                          : "linear-gradient(135deg, #f44336 0%, #d32f2f 100%)",
                        color: "white",
                        borderRadius: 2,
                        p: 1.5,
                        height: "100%",
                        boxShadow: selectedVoter?.isActive
                          ? "0 4px 15px rgba(76, 175, 80, 0.3)"
                          : "0 4px 15px rgba(244, 67, 54, 0.3)",
                      }}
                    >
                      <Box display="flex" alignItems="center" gap={2}>
                        {selectedVoter?.isActive ? (
                          <ActiveIcon sx={{ fontSize: 24 }} />
                        ) : (
                          <InactiveIcon sx={{ fontSize: 24 }} />
                        )}
                        <Box>
                          <Typography variant="caption" sx={{ opacity: 0.8 }}>
                            STATUS
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 600 }}>
                            {selectedVoter?.isActive ? "Active" : "Inactive"}
                          </Typography>
                        </Box>
                      </Box>
                    </Card>
                  </Grid>
                </Grid>
              </Box>
            ) : (
              // Create/Edit Voter Form
              <Box
                component="form"
                noValidate
                sx={{ maxHeight: "45vh", overflowY: "auto" }}
              >
                <Stack spacing={1.5} sx={{ mt: 1 }}>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Voter Number"
                        value={voterForm.voterNumber}
                        onChange={(e) =>
                          setVoterForm({
                            ...voterForm,
                            voterNumber: e.target.value,
                          })
                        }
                        required
                        variant="outlined"
                        size="small"
                        helperText="Official voter registration number"
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="ID Number"
                        value={voterForm.idNumber}
                        onChange={(e) =>
                          setVoterForm({
                            ...voterForm,
                            idNumber: e.target.value,
                          })
                        }
                        variant="outlined"
                        size="small"
                        helperText="National ID or Passport Number"
                      />
                    </Grid>
                  </Grid>

                  <TextField
                    fullWidth
                    label="Full Name"
                    value={voterForm.name}
                    onChange={(e) =>
                      setVoterForm({ ...voterForm, name: e.target.value })
                    }
                    required
                    variant="outlined"
                    size="small"
                  />

                  <FormControl fullWidth variant="outlined" size="small">
                    <InputLabel>Polling Station</InputLabel>
                    <Select
                      value={voterForm.pollingStationId || ""}
                      onChange={(e) =>
                        setVoterForm({
                          ...voterForm,
                          pollingStationId: e.target.value,
                        })
                      }
                      label="Polling Station"
                      disabled={loadingStations}
                    >
                      <MenuItem value="">
                        <em>Select a polling station</em>
                      </MenuItem>
                      {pollingStations.map((station) => (
                        <MenuItem
                          key={station.id}
                          value={station.id.toString()}
                        >
                          {station.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <FormControlLabel
                    control={
                      <Switch
                        checked={voterForm.isActive}
                        onChange={(e) =>
                          setVoterForm({
                            ...voterForm,
                            isActive: e.target.checked,
                          })
                        }
                        size="small"
                      />
                    }
                    label="Active Voter"
                  />
                </Stack>
              </Box>
            )}
          </DialogContent>
          <DialogActions
            sx={{ p: 3, gap: 2, backgroundColor: "rgba(102, 126, 234, 0.05)" }}
          >
            <Button
              onClick={() => {
                setOpenViewDialog(false);
                setOpenEditDialog(false);
                setOpenCreateDialog(false);
                setSelectedVoter(null);
                setShowPassword(false);
                setVoterForm({
                  voterId: "",
                  firstName: "",
                  lastName: "",
                  middleName: "",
                  idNumber: "",
                  phone: "",
                  email: "",
                  address: "",
                  ward: "",
                  constituency: "",
                  county: "",
                  pollingStationId: "",
                  age: "",
                  gender: "male",
                  occupation: "",
                  supportLevel: "unknown",
                  notes: "",
                  isActive: true,
                });
              }}
              variant="outlined"
              sx={{
                borderColor: "#667eea",
                color: "#667eea",
                fontWeight: 600,
                borderRadius: 2,
                px: 3,
                py: 1,
                "&:hover": {
                  borderColor: "#5a6fd8",
                  backgroundColor: "rgba(102, 126, 234, 0.1)",
                },
              }}
            >
              {openViewDialog ? "Close" : "Cancel"}
            </Button>
            {(openEditDialog || openCreateDialog) && (
              <Button
                onClick={openEditDialog ? handleUpdateVoter : handleCreateVoter}
                variant="contained"
                startIcon={
                  (openEditDialog && isUpdating) ||
                  (openCreateDialog && isCreating) ? (
                    <CircularProgress size={20} color="inherit" />
                  ) : (
                    <AddIcon />
                  )
                }
                sx={{
                  background:
                    "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  borderRadius: 2,
                  px: 4,
                  py: 1,
                  fontWeight: 600,
                  textTransform: "none",
                  boxShadow: "0 4px 15px rgba(102, 126, 234, 0.3)",
                  "&:hover": {
                    background:
                      "linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%)",
                    transform: "translateY(-1px)",
                    boxShadow: "0 6px 20px rgba(102, 126, 234, 0.4)",
                  },
                  "&:disabled": {
                    background: "rgba(102, 126, 234, 0.3)",
                    color: "rgba(255, 255, 255, 0.6)",
                  },
                  transition: "all 0.3s ease",
                }}
                disabled={
                  !voterForm.name ||
                  !voterForm.voterNumber ||
                  (openEditDialog && isUpdating) ||
                  (openCreateDialog && isCreating)
                }
              >
                {openEditDialog
                  ? isUpdating
                    ? "Updating..."
                    : "Update Voter"
                  : isCreating
                  ? "Creating..."
                  : "Create Voter"}
              </Button>
            )}
          </DialogActions>
        </Dialog>

        {/* Upload Dialog */}
        <Dialog
          open={openUploadDialog}
          onClose={() => {
            setOpenUploadDialog(false);
            setUploadFile(null);
            setSelectedPollingStation("");
            setUploadResults(null);
          }}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            <Box display="flex" alignItems="center" gap={2}>
              <UploadIcon sx={{ color: "#667eea", fontSize: 28 }} />
              <Box>
                <Typography variant="h6" fontWeight="600">
                  Upload Voters from Excel
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Upload voter data for a specific polling station
                </Typography>
              </Box>
            </Box>
          </DialogTitle>
          <DialogContent>
            <Stack spacing={3} sx={{ mt: 2 }}>
              {/* Polling Station Selection */}
              <FormControl fullWidth>
                <InputLabel>Select Polling Station</InputLabel>
                <Select
                  value={selectedPollingStation}
                  onChange={(e) => setSelectedPollingStation(e.target.value)}
                  label="Select Polling Station"
                  disabled={loadingStations}
                >
                  <MenuItem value="">
                    <em>Choose a polling station</em>
                  </MenuItem>
                  {pollingStations.map((station) => (
                    <MenuItem key={station.id} value={station.id.toString()}>
                      {station.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* File Upload */}
              <Box>
                <Typography variant="subtitle2" gutterBottom>
                  Excel File Format
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 2 }}
                >
                  Your Excel file should have these columns:{" "}
                  <strong>Voter Number</strong>, <strong>Name</strong>,{" "}
                  <strong>ID Number</strong> (optional), <strong>Active</strong>{" "}
                  (optional)
                </Typography>
                <input
                  accept=".xlsx,.xls"
                  style={{ display: "none" }}
                  id="excel-upload"
                  type="file"
                  onChange={handleFileUpload}
                />
                <label htmlFor="excel-upload">
                  <Button
                    variant="outlined"
                    component="span"
                    startIcon={<UploadIcon />}
                    sx={{
                      borderColor: "#667eea",
                      color: "#667eea",
                      "&:hover": {
                        borderColor: "#5a6fd8",
                        backgroundColor: "rgba(102, 126, 234, 0.1)",
                      },
                    }}
                  >
                    Choose Excel File
                  </Button>
                </label>
                {uploadFile && (
                  <Typography
                    variant="body2"
                    sx={{ mt: 1, color: "success.main" }}
                  >
                    Selected: {uploadFile.name}
                  </Typography>
                )}
              </Box>

              {/* Upload Results */}
              {uploadResults && (
                <Alert severity={uploadResults.success ? "success" : "error"}>
                  {uploadResults.success ? (
                    <Box>
                      <Typography variant="subtitle2">
                        Upload completed successfully!
                      </Typography>
                      <Typography variant="body2">
                        Created: {uploadResults.created} out of{" "}
                        {uploadResults.total} voters
                      </Typography>
                      {uploadResults.errors &&
                        uploadResults.errors.length > 0 && (
                          <Typography variant="body2" sx={{ mt: 1 }}>
                            Errors: {uploadResults.errors.length} rows had
                            issues
                          </Typography>
                        )}
                    </Box>
                  ) : (
                    <Typography variant="body2">
                      Upload failed: {uploadResults.error}
                    </Typography>
                  )}
                </Alert>
              )}
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 3, gap: 2 }}>
            <Button
              onClick={() => {
                setOpenUploadDialog(false);
                setUploadFile(null);
                setSelectedPollingStation("");
                setUploadResults(null);
              }}
              variant="outlined"
            >
              Cancel
            </Button>
            <Button
              onClick={handleBulkUpload}
              variant="contained"
              disabled={!uploadFile || !selectedPollingStation || uploading}
              startIcon={
                uploading ? <CircularProgress size={20} /> : <UploadIcon />
              }
              sx={{
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                "&:hover": {
                  background:
                    "linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%)",
                },
              }}
            >
              {uploading ? "Uploading..." : "Upload Voters"}
            </Button>
          </DialogActions>
        </Dialog>
      </Paper>
    </Box>
  );
};

export default VotersTable;
