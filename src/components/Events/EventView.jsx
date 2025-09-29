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
} from "@mui/material";
import {
  ArrowBack as ArrowBackIcon,
  Event as EventIcon,
  LocationOn as LocationIcon,
  CalendarToday as CalendarIcon,
  AccessTime as TimeIcon,
  People as PeopleIcon,
  Description as DescriptionIcon,
  Public as PublicIcon,
  Lock as PrivateIcon,
} from "@mui/icons-material";

const EventView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchEvent();
  }, [id]);

  const fetchEvent = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem("token");

      if (!token) {
        setError("No authentication token found. Please login again.");
        return;
      }

      const response = await fetch(`/api/campaign/events/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setEvent(result.data);
      } else {
        setError(result.message || "Failed to fetch event details");
      }
    } catch (err) {
      setError("Failed to fetch event details");
      console.error("Error fetching event:", err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatTime = (timeString) => {
    if (!timeString) return "N/A";
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "planned":
        return "info";
      case "confirmed":
        return "success";
      case "in_progress":
        return "warning";
      case "completed":
        return "default";
      case "cancelled":
        return "error";
      default:
        return "default";
    }
  };

  const getEventTypeColor = (type) => {
    switch (type) {
      case "rally":
        return "primary";
      case "meeting":
        return "secondary";
      case "fundraiser":
        return "success";
      case "volunteer_training":
        return "warning";
      case "community_outreach":
        return "info";
      default:
        return "default";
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
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate("/events")}
        >
          Back to Events
        </Button>
      </Container>
    );
  }

  if (!event) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Alert severity="warning" sx={{ mb: 2 }}>
          Event not found
        </Alert>
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate("/events")}
        >
          Back to Events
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
                onClick={() => navigate("/events")}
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
                  {event.eventTitle}
                </Typography>
                <Typography variant="body1" sx={{ opacity: 0.9 }}>
                  Event Details
                </Typography>
              </Box>
            </Box>
          </Box>
        </Box>

        {/* Content */}
        <Box sx={{ p: 3 }}>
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
                      <EventIcon />
                      <Box>
                        <Typography variant="body2" sx={{ opacity: 0.8 }}>
                          Event Type
                        </Typography>
                        <Chip
                          label={event.eventType
                            ?.replace(/_/g, " ")
                            .toUpperCase()}
                          color={getEventTypeColor(event.eventType)}
                          size="small"
                          sx={{ mt: 0.5 }}
                        />
                      </Box>
                    </Box>
                    <Box display="flex" alignItems="center" gap={1}>
                      <LocationIcon />
                      <Box>
                        <Typography variant="body2" sx={{ opacity: 0.8 }}>
                          Venue
                        </Typography>
                        <Typography variant="body1">
                          {event.venue || "Not specified"}
                        </Typography>
                      </Box>
                    </Box>
                    <Box display="flex" alignItems="center" gap={1}>
                      <CalendarIcon />
                      <Box>
                        <Typography variant="body2" sx={{ opacity: 0.8 }}>
                          Date
                        </Typography>
                        <Typography variant="body1">
                          {formatDate(event.eventDate)}
                        </Typography>
                      </Box>
                    </Box>
                    <Box display="flex" alignItems="center" gap={1}>
                      <TimeIcon />
                      <Box>
                        <Typography variant="body2" sx={{ opacity: 0.8 }}>
                          Time
                        </Typography>
                        <Typography variant="body1">
                          {formatTime(event.startTime)} -{" "}
                          {formatTime(event.endTime)}
                        </Typography>
                      </Box>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>

            {/* Status & Attendance */}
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
                    Status & Attendance
                  </Typography>
                  <Stack spacing={2}>
                    <Box>
                      <Typography variant="body2" sx={{ opacity: 0.8 }}>
                        Status
                      </Typography>
                      <Chip
                        label={event.status?.toUpperCase()}
                        color={getStatusColor(event.status)}
                        size="small"
                        sx={{ mt: 0.5 }}
                      />
                    </Box>
                    <Box display="flex" alignItems="center" gap={1}>
                      <PeopleIcon />
                      <Box>
                        <Typography variant="body2" sx={{ opacity: 0.8 }}>
                          Expected Attendance
                        </Typography>
                        <Typography variant="body1">
                          {event.expectedAttendance?.toLocaleString() || 0}
                        </Typography>
                      </Box>
                    </Box>
                    {event.actualAttendance && (
                      <Box display="flex" alignItems="center" gap={1}>
                        <PeopleIcon />
                        <Box>
                          <Typography variant="body2" sx={{ opacity: 0.8 }}>
                            Actual Attendance
                          </Typography>
                          <Typography variant="body1">
                            {event.actualAttendance.toLocaleString()}
                          </Typography>
                        </Box>
                      </Box>
                    )}
                    <Box display="flex" alignItems="center" gap={1}>
                      {event.isPublic ? <PublicIcon /> : <PrivateIcon />}
                      <Typography variant="body1">
                        {event.isPublic ? "Public Event" : "Private Event"}
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>

            {/* Description */}
            {event.description && (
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
                      <DescriptionIcon />
                      <Typography variant="h6">Description</Typography>
                    </Box>
                    <Typography variant="body1">{event.description}</Typography>
                  </CardContent>
                </Card>
              </Grid>
            )}

            {/* Invites */}
            {event.invites && event.invites.length > 0 && (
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
                      Invited Guests ({event.invites.length})
                    </Typography>
                    <Box display="flex" flexWrap="wrap" gap={1}>
                      {event.invites.map((invite, index) => (
                        <Chip
                          key={index}
                          label={invite}
                          size="small"
                          sx={{
                            bgcolor: "rgba(255, 255, 255, 0.2)",
                            color: "white",
                            "& .MuiChip-label": { color: "white" },
                          }}
                        />
                      ))}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            )}

            {/* Images */}
            {event.images && event.images.length > 0 && (
              <Grid item xs={12}>
                <Card
                  sx={{
                    background:
                      "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)",
                    color: "white",
                  }}
                >
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Event Images ({event.images.length})
                    </Typography>
                    <Grid container spacing={2}>
                      {event.images.map((image, index) => (
                        <Grid item xs={12} sm={6} md={4} key={index}>
                          <Box
                            component="img"
                            src={`/api/${image}`}
                            alt={`Event image ${index + 1}`}
                            sx={{
                              width: "100%",
                              height: 200,
                              objectFit: "cover",
                              borderRadius: 2,
                              border: "2px solid rgba(255, 255, 255, 0.3)",
                            }}
                          />
                        </Grid>
                      ))}
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>
            )}

            {/* Creator Info */}
            {event.creator && (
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
                      Created By
                    </Typography>
                    <Box display="flex" alignItems="center" gap={2}>
                      <Avatar sx={{ bgcolor: "rgba(255, 255, 255, 0.2)" }}>
                        {event.creator.name?.charAt(0)}
                      </Avatar>
                      <Box>
                        <Typography variant="h6">
                          {event.creator.name}
                        </Typography>
                        <Typography variant="body2" sx={{ opacity: 0.8 }}>
                          {event.creator.email}
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            )}
          </Grid>
        </Box>
      </Container>
    </Box>
  );
};

export default EventView;
