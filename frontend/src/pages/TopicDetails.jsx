
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

import {
  ArrowLeft,
  BookOpen,
  Clock,
  FileText,
  ExternalLink,
  Video,
  CheckCircle,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

function TopicDetails() {
  const { goalId, topicId } = useParams();
  const navigate = useNavigate();

  const [topic, setTopic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTopicDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const token = sessionStorage.getItem("token");

        const response = await axios.get(
          `http://localhost:5000/api/learning-paths/${goalId}/topics/${topicId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setTopic(response.data.topic);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load topic details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTopicDetails();
  }, [goalId, topicId]);

  const getResourceIcon = (type) => {
    switch (type?.toLowerCase()) {
      case "video":
        return <Video size={22} />;

      case "documentation":
        return <BookOpen size={22} />;

      case "article":
        return <FileText size={22} />;

      default:
        return <ExternalLink size={22} />;
    }
  };

  const getResourceClass = (type) => {
    return type?.toLowerCase().replace(/\s+/g, "-") || "other";
  };

  if (loading) {
    return (
      <div className="topic-details-state">
        <LoaderCircle className="loading-spinner" size={36} />
        <h3>Loading topic details...</h3>
        <p>Please wait while we prepare your learning material.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="topic-details-state">
        <AlertCircle size={38} />
        <h3>Unable to load topic</h3>
        <p>{error}</p>

        <button
          className="topic-back-button"
          onClick={() => navigate("/learning-paths")}
        >
          <ArrowLeft size={17} />
          Back to Learning Paths
        </button>
      </div>
    );
  }

  if (!topic) return null;

  return (
    <div className="topic-details-page">
      <button
        className="topic-back-button"
        onClick={() => navigate("/learning-paths")}
      >
        <ArrowLeft size={18} />
        Back to Learning Paths
      </button>

      {/* Topic Header */}
      <div className="topic-details-header">
        <div className="topic-heading-icon">
          <BookOpen size={30} />
        </div>

        <div className="topic-heading-content">
          <span className="topic-category">
            {topic.category}
          </span>

          <h1>{topic.title}</h1>

          <p>{topic.description}</p>
        </div>
      </div>

      {/* Topic Information */}
      <div className="topic-info-grid">
        <div className="topic-info-card">
          <div className="topic-info-icon">
            <Clock size={21} />
          </div>
          <div>
            <span>Estimated Time</span>
            <h3>{topic.estimatedHours} Hours</h3>
          </div>
        </div>

        <div className="topic-info-card">
          <div className="topic-info-icon">
            <BookOpen size={21} />
          </div>
          <div>
            <span>Learning Resources</span>
            <h3>{topic.resources?.length || 0} Resources</h3>
          </div>
        </div>

        <div className="topic-info-card">
          <div className="topic-info-icon">
            <CheckCircle size={21} />
          </div>
          <div>
            <span>Topic Status</span>
            <h3>{topic.status}</h3>
          </div>
        </div>
      </div>

      {/* Learning Resources */}
      <section className="topic-resources-section">
        <div className="topic-section-heading">
          <div>
            <h2>Learning Resources</h2>
            <p>
              Explore these resources to understand and practise
              this topic.
            </p>
          </div>
        </div>

        {topic.resources?.length > 0 ? (
          <div className="topic-resources-grid">
            {topic.resources.map((resource, index) => (
              <div
                className="topic-resource-card"
                key={resource._id || `${resource.title}-${index}`}
              >
                <div
                  className={`topic-resource-icon ${getResourceClass(
                    resource.type
                  )}`}
                >
                  {getResourceIcon(resource.type)}
                </div>

                <div className="topic-resource-content">
                  <span className="topic-resource-type">
                    {resource.type || "Other"}
                  </span>

                  <h3>{resource.title}</h3>
                </div>

                <a
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="topic-resource-link"
                >
                  Open Resource
                  <ExternalLink size={16} />
                </a>
              </div>
            ))}
          </div>
        ) : (
          <div className="topic-empty-resources">
            <BookOpen size={32} />
            <p>No learning resources are available yet.</p>
          </div>
        )}
      </section>
    </div>
  );
}

export default TopicDetails;
