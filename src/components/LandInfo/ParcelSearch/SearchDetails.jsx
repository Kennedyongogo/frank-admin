import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  Typography,
  Grid,
  Divider,
  Button,
  CircularProgress,
  Chip,
  Stepper,
  Step,
  StepLabel,
  Dialog,
  DialogContent,
  DialogActions,
  Alert,
} from "@mui/material";
import { useParams } from "react-router-dom";
import {
  Download as DownloadIcon,
  Preview as PreviewIcon,
  PictureAsPdf,
  FileDownload,
} from "@mui/icons-material";
import dayjs from "dayjs";
import { PDFDownloadLink, PDFViewer } from "@react-pdf/renderer";
import SearchCertificate from "./SearchCertificate";
import { pdf } from "@react-pdf/renderer";

const SearchDetails = () => {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState(null);
  const [parcel, setParcel] = useState(null);
  const [ownership, setOwnership] = useState(null);
  const [billing, setBilling] = useState(null);
  const [valuation, setValuation] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const fetchSearchDetails = async () => {
    setLoading(true);
    try {
      // Fetch search details
      const searchRes = await fetch(`/api/searches/${id}`);
      const searchData = await searchRes.json();
      setSearch(searchData);

      // Fetch parcel details
      const parcelRes = await fetch(
        `/api/landparcels?plotNo=${searchData.plotNumber}&includeAdminUnits=true`
      );
      const parcelData = await parcelRes.json();

      setParcel(parcelData);

      // Fetch ownership details
      const ownershipRes = await fetch(
        `/api/ownerships?plotNo=${searchData.plotNumber}`
      );

      const ownershipData = await ownershipRes.json();

      setOwnership(ownershipData);

      const billingRes = await fetch(
        `/api/billings?plotNo=${searchData.plotNumber}`
      );

      const billingData = await billingRes.json();

      setBilling(billingData);

      // Fetch valuation details
      const valuationRes = await fetch(
        `/api/valuations?plotNo=${searchData.plotNumber}`
      );
      const valuationData = await valuationRes.json();

      setValuation(valuationData);
    } catch (error) {
      console.error("Error fetching details:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSearchDetails();
  }, [id]);

  const handleComplete = async () => {
    setSaving(true);
    try {
      // First generate the PDF with compression
      const blob = await pdf(
        <SearchCertificate
          search={search}
          parcel={parcel}
          ownership={ownership}
          valuation={valuation}
          billing={billing}
        />,
        {
          compress: true,
        }
      ).toBlob();

      // Convert blob to base64 in chunks
      const reader = new FileReader();
      reader.readAsDataURL(blob);

      const result = await new Promise((resolve, reject) => {
        reader.onloadend = () => resolve(reader.result);
        reader.onerror = reject;
      });

      const base64data = result.split(",")[1];

      // Save certificate and update status
      const response = await fetch(`/api/searches/${id}/certificate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          pdfContent: base64data,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || "Failed to complete search and save certificate"
        );
      }

      const data = await response.json();
      setSearch(data.search);

      // Refresh the search details
      await fetchSearchDetails();

      // Show the preview
      setPreviewOpen(true);
    } catch (error) {
      console.error("Error completing search:", error);
      // You might want to show an error message to the user here
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "400px",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
        <Typography variant="h5">Search Details</Typography>
        <Box sx={{ display: "flex", gap: 2 }}>
          {search?.status === "Completed" && (
            <>
              <Button
                variant="outlined"
                startIcon={<PreviewIcon />}
                onClick={() => setPreviewOpen(true)}
              >
                Preview Certificate
              </Button>
              <PDFDownloadLink
                document={
                  <SearchCertificate
                    search={search}
                    parcel={parcel}
                    ownership={ownership}
                    valuation={valuation}
                    billing={billing}
                  />
                }
                fileName={`search-certificate-${search?.reference}.pdf`}
              >
                {({ loading: pdfLoading }) => (
                  <Button
                    variant="contained"
                    startIcon={<DownloadIcon />}
                    disabled={pdfLoading}
                  >
                    Download Certificate
                  </Button>
                )}
              </PDFDownloadLink>
            </>
          )}
          {search?.status !== "Completed" && (
            <Button
              variant="contained"
              color="success"
              onClick={handleComplete}
              disabled={saving}
            >
              {saving ? <CircularProgress size={24} /> : "Complete Search"}
            </Button>
          )}
        </Box>
      </Box>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12 }}>
          <Card sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Application Details
            </Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Reference Number
                </Typography>
                <Typography variant="body1">{search?.reference}</Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Status
                </Typography>
                <Chip
                  label={search?.status}
                  color={
                    search?.status === "Ongoing"
                      ? "warning"
                      : search?.status === "Completed"
                      ? "success"
                      : "error"
                  }
                  size="small"
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Submission Date
                </Typography>
                <Typography variant="body1">
                  {dayjs(search?.createdAt).format("MMM D, YYYY h:mm A")}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Plot Number
                </Typography>
                <Typography variant="body1">{search?.plotNumber}</Typography>
              </Grid>
            </Grid>
          </Card>
        </Grid>

        <Grid size={{ xs: 12 }}>
          <Card sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Property Details
            </Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  FR Number
                </Typography>
                <Typography variant="body1">{parcel?.data[0]?.frNo}</Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Size
                </Typography>
                <Typography variant="body1">{parcel?.data[0]?.area}</Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Type
                </Typography>
                <Typography variant="body1">{parcel?.data[0]?.type}</Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Change Types
                </Typography>
                <Typography variant="body1">
                  {parcel?.data[0]?.changeTypes}
                </Typography>
              </Grid>
            </Grid>
          </Card>
        </Grid>

        <Grid size={{ xs: 12 }}>
          <Card sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Ownership Information
            </Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Owner Name
                </Typography>
                <Typography variant="body1">
                  {ownership?.data[0]?.name}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Phone Number
                </Typography>
                <Typography variant="body1">
                  {ownership?.data[0]?.phoneNumber}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  National ID
                </Typography>
                <Typography variant="body1">
                  {ownership?.data[0]?.nationalId || "Not provided"}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Ownership Type
                </Typography>
                <Typography variant="body1">
                  {ownership?.data[0]?.ownershipType || "Not specified"}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Physical Address
                </Typography>
                <Typography variant="body1">
                  {ownership?.data[0]?.physicalAddress || "Not provided"}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Postal Address
                </Typography>
                <Typography variant="body1">
                  {ownership?.data[0]?.postalAddress || "Not provided"}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Sub County
                </Typography>
                <Typography variant="body1">
                  {ownership?.data[0]?.subCounty || "Not specified"}
                </Typography>
              </Grid>
            </Grid>
          </Card>
        </Grid>

        <Grid size={{ xs: 12 }}>
          <Card sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Valuation Information
            </Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Plot Size
                </Typography>
                <Typography variant="body1">
                  {valuation?.data[0]?.size} Ha
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Plot Dimensions
                </Typography>
                <Typography variant="body1">
                  {valuation?.data[0]?.plotDimensions || "Not specified"}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Rate
                </Typography>
                <Typography variant="body1">
                  {valuation?.data[0]?.rate || 0}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Land Use
                </Typography>
                <Typography variant="body1">
                  {valuation?.data[0]?.use || "Not specified"}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Tenure
                </Typography>
                <Typography variant="body1">
                  {valuation?.data[0]?.tenure || "Not specified"}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Private
                </Typography>
                <Typography variant="body1">
                  {valuation?.data[0]?.private ? "Yes" : "No"}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Remarks
                </Typography>
                <Typography variant="body1">
                  {valuation?.data[0]?.remarks || "No remarks"}
                </Typography>
              </Grid>
            </Grid>
          </Card>
        </Grid>

        <Grid size={{ xs: 12 }}>
          <Card sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Applicant Information
            </Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Applicant Name
                </Typography>
                <Typography variant="body1">{search?.applicantName}</Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Phone Number
                </Typography>
                <Typography variant="body1">
                  {search?.applicantPhone}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  ID Number
                </Typography>
                <Typography variant="body1">{search?.idNumber}</Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Purpose of Search
                </Typography>
                <Typography variant="body1">
                  {search?.purposeOfSearch}
                </Typography>
              </Grid>
            </Grid>
          </Card>
        </Grid>

        <Grid size={{ xs: 12 }}>
          <Card sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Search Certificate
            </Typography>
            <Box
              sx={{
                border: "1px solid #e0e0e0",
                borderRadius: 1,
                bgcolor: "#f8f9fa",
                p: 3,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 2,
              }}
            >
              {search?.status === "Completed" ? (
                search?.searchCertificate ? (
                  <>
                    <PictureAsPdf
                      sx={{
                        fontSize: 48,
                        color: "error.main",
                        mb: 1,
                      }}
                    />
                    <Button
                      variant="contained"
                      color="primary"
                      startIcon={<FileDownload />}
                      onClick={() => {
                        const certificateUrl = `/api/uploads/certificates/${search.searchCertificate}`;
                        window.open(certificateUrl, "_blank");
                      }}
                      sx={{
                        borderRadius: 2,
                        textTransform: "none",
                        boxShadow: "none",
                        "&:hover": {
                          boxShadow: "none",
                          bgcolor: "primary.dark",
                        },
                      }}
                    >
                      View Certificate
                    </Button>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      align="center"
                      sx={{ maxWidth: 300 }}
                    >
                      Click to view or download the official search certificate
                    </Typography>
                  </>
                ) : (
                  <Alert severity="info" sx={{ width: "100%" }}>
                    Certificate is being processed. Please check back later.
                  </Alert>
                )
              ) : (
                <Alert severity="info" sx={{ width: "100%" }}>
                  Certificate will be available once the search is completed
                </Alert>
              )}
            </Box>
          </Card>
        </Grid>
      </Grid>

      {/* Certificate Preview Dialog */}
      <Dialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogContent sx={{ height: "80vh", p: 0 }}>
          <PDFViewer width="100%" height="100%" style={{ border: "none" }}>
            <SearchCertificate
              search={search}
              parcel={parcel}
              ownership={ownership}
              valuation={valuation}
              billing={billing}
            />
          </PDFViewer>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPreviewOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SearchDetails;
