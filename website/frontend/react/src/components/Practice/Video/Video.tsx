import YouTube from "react-youtube";
import styles from "./Video.module.css";

interface VideoProps {
    videoId: string;
}

function Video({ videoId }: VideoProps) {
  return <YouTube videoId={videoId} className={styles.videoContainer} iframeClassName={styles.video}/>;
}

export default Video;