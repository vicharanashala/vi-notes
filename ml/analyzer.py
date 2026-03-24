import json
import numpy as np
from datetime import datetime
from typing import Dict, Any, List, Optional

class AuthenticityAnalyzer:
    def __init__(self):
        """Initialize the authenticity analyzer"""
        self.weights = {
            'typing_rhythm': 0.3,
            'edit_patterns': 0.25,
            'linguistic_features': 0.25,
            'temporal_features': 0.2
        }
    
    def analyze(self, session_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Analyze session data for authenticity
        
        Args:
            session_data: Dictionary containing session information
        
        Returns:
            Dictionary with analysis results
        """
        try:
            # Extract data
            content = session_data.get('content', '')
            keystrokes = session_data.get('keystrokesData', [])
            paste_events = session_data.get('pasteEventsData', [])
            avg_speed = session_data.get('avgTypingSpeed', 0)
            total_time = session_data.get('totalTime', 0)
            
            # Calculate individual scores
            typing_score = self._analyze_typing_rhythm(keystrokes, avg_speed)
            edit_score = self._analyze_edit_patterns(keystrokes, paste_events)
            linguistic_score = self._analyze_linguistic_features(content)
            temporal_score = self._analyze_temporal_patterns(keystrokes, total_time)
            
            # Calculate overall confidence score (0-100)
            overall_score = (
                typing_score * self.weights['typing_rhythm'] +
                edit_score * self.weights['edit_patterns'] +
                linguistic_score * self.weights['linguistic_features'] +
                temporal_score * self.weights['temporal_features']
            )
            
            # Determine if content appears human-written
            is_human = overall_score > 60
            
            # Generate suspicious patterns
            suspicious_patterns = []
            if typing_score < 50:
                suspicious_patterns.append("Unnatural typing rhythm detected")
            if edit_score < 50:
                suspicious_patterns.append("Unusual editing patterns")
            if linguistic_score < 50:
                suspicious_patterns.append("AI-like linguistic patterns")
            if temporal_score < 50:
                suspicious_patterns.append("Non-human temporal patterns")
            
            return {
                'confidence_score': round(overall_score, 2),
                'is_human': is_human,
                'typing_rhythm_score': round(typing_score, 2),
                'edit_patterns_score': round(edit_score, 2),
                'linguistic_score': round(linguistic_score, 2),
                'temporal_score': round(temporal_score, 2),
                'suspicious_patterns': suspicious_patterns,
                'analysis_timestamp': datetime.now().isoformat(),
                'metrics': {
                    'total_keystrokes': len(keystrokes),
                    'paste_events': len(paste_events),
                    'avg_typing_speed': avg_speed,
                    'total_time_seconds': total_time
                }
            }
            
        except Exception as e:
            print(f"Error in analysis: {str(e)}")
            return {
                'confidence_score': 50.0,
                'is_human': True,
                'error': str(e),
                'analysis_timestamp': datetime.now().isoformat()
            }
    
    def _analyze_typing_rhythm(self, keystrokes: List[Dict], avg_speed: float) -> float:
        """Analyze typing rhythm patterns"""
        if len(keystrokes) < 10:
            return 70.0  # Default score for minimal data
        
        # Calculate inter-keystroke intervals
        intervals = []
        prev_time = None
        
        for keystroke in keystrokes:
            if prev_time and keystroke.get('eventType') == 'keydown':
                interval = keystroke['timestamp'] - prev_time
                intervals.append(interval)
            if keystroke.get('eventType') == 'keydown':
                prev_time = keystroke['timestamp']
        
        if not intervals:
            return 70.0
        
        # Calculate variance in typing speed
        interval_array = np.array(intervals)
        variance = np.var(interval_array)
        mean_interval = np.mean(interval_array)
        
        # Human typing typically has higher variance
        cv = np.std(interval_array) / mean_interval if mean_interval > 0 else 0
        
        # Score based on coefficient of variation
        # Humans typically have CV between 0.3-0.8
        if 0.2 <= cv <= 1.0:
            score = min(100, cv * 100)
        else:
            score = max(0, 100 - abs(cv - 0.5) * 200)
        
        return max(0, min(100, score))
    
    def _analyze_edit_patterns(self, keystrokes: List[Dict], paste_events: List[Dict]) -> float:
        """Analyze editing patterns"""
        if len(keystrokes) < 5:
            return 70.0
        
        # Count deletions and corrections
        deletions = sum(1 for k in keystrokes if k.get('key') in ['Backspace', 'Delete'])
        
        # Check for natural edit patterns
        if deletions > 0:
            edit_ratio = deletions / len(keystrokes)
            # Natural edit ratio is typically 0.05-0.2
            if 0.05 <= edit_ratio <= 0.2:
                score = 90
            elif edit_ratio < 0.05:
                score = 70
            else:
                score = 50
        else:
            score = 60
        
        # Penalize paste events
        if paste_events:
            score *= max(0, 1 - (len(paste_events) * 0.1))
        
        return max(0, min(100, score))
    
    def _analyze_linguistic_features(self, content: str) -> float:
        """Analyze linguistic patterns"""
        if not content or len(content) < 100:
            return 70.0
        
        # Simple linguistic analysis
        words = content.split()
        sentences = content.split('.')
        
        # Check sentence length variation
        sentence_lengths = [len(s.split()) for s in sentences if s.strip()]
        if sentence_lengths:
            length_variance = np.var(sentence_lengths)
            # Higher variance is more human-like
            score = min(100, length_variance / 2)
        else:
            score = 50
        
        # Check vocabulary diversity (simplified)
        unique_words = len(set(word.lower() for word in words))
        total_words = len(words)
        diversity = unique_words / total_words if total_words > 0 else 0
        
        # Human writing typically has diversity between 0.3-0.6
        diversity_score = 100 - abs(diversity - 0.45) * 200
        
        # Combine scores
        final_score = (score * 0.6) + (diversity_score * 0.4)
        
        return max(0, min(100, final_score))
    
    def _analyze_temporal_patterns(self, keystrokes: List[Dict], total_time: float) -> float:
        """Analyze temporal patterns"""
        if len(keystrokes) < 10 or total_time == 0:
            return 70.0
        
        # Check for natural pauses
        intervals = []
        prev_time = None
        
        for keystroke in keystrokes:
            if keystroke.get('eventType') == 'keydown':
                if prev_time:
                    intervals.append(keystroke['timestamp'] - prev_time)
                prev_time = keystroke['timestamp']
        
        if not intervals:
            return 70.0
        
        # Look for natural pause patterns (pauses after sentences)
        long_pauses = sum(1 for i in intervals if i > 1000)  # pauses > 1 second
        
        if len(intervals) > 0:
            pause_ratio = long_pauses / len(intervals)
            # Humans have 2-10% long pauses
            if 0.02 <= pause_ratio <= 0.1:
                score = 90
            elif pause_ratio < 0.02:
                score = 70
            else:
                score = 50
        else:
            score = 70
        
        return score

# Create a singleton instance
analyzer = AuthenticityAnalyzer()

def analyze_authenticity(session_data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Wrapper function for analyzing session authenticity
    
    Args:
        session_data: Dictionary containing session data
    
    Returns:
        Analysis results dictionary
    """
    return analyzer.analyze(session_data)

# For testing
if __name__ == "__main__":
    # Test with sample data
    test_data = {
        'content': "This is a test document. It contains multiple sentences. The typing patterns should be analyzed.",
        'keystrokesData': [
            {'key': 'T', 'timestamp': 1000, 'eventType': 'keydown'},
            {'key': 'h', 'timestamp': 1100, 'eventType': 'keydown'},
            {'key': 'i', 'timestamp': 1200, 'eventType': 'keydown'},
            {'key': 's', 'timestamp': 1300, 'eventType': 'keydown'},
            {'key': ' ', 'timestamp': 1400, 'eventType': 'keydown'},
        ],
        'pasteEventsData': [],
        'avgTypingSpeed': 40.5,
        'totalTime': 30
    }
    
    result = analyze_authenticity(test_data)
    print(json.dumps(result, indent=2))