import { TimelineController } from './TimelineController.js';

export class VisualizationEngine {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.timeline = new TimelineController();
    this.visualizers = {};
    this.activeVisualizer = null;

    // viz-render-area fills the canvas inside #viz-container
    this.vizArea = document.createElement('div');
    this.vizArea.id = 'viz-render-area';
    this.vizArea.style.cssText = 'flex:1;width:100%;min-height:0;overflow:auto;display:flex;align-items:center;justify-content:center;';
    if (this.container) {
      this.container.appendChild(this.vizArea);
    }

    this.timeline.onStepChange = (event, index) => {
      if (this.activeVisualizer) {
        this.activeVisualizer.renderStep(event, index);
      }
      this.updatePlaybackUI(index);
    };
  }

  registerVisualizer(type, visualizer) {
    this.visualizers[type] = visualizer;
  }

  setTrace(type, trace) {
    this.activeVisualizer = this.visualizers[type] || null;
    if (this.activeVisualizer) {
      this.activeVisualizer.init(this.vizArea, trace);
    }
    this.timeline.setTrace(trace);
    this.updatePlaybackUI(-1);
  }

  updatePlaybackUI(index) {
    const progress = document.getElementById('playback-progress');
    const stepLabel = document.getElementById('playback-step');
    if (progress) {
      progress.value = this.timeline.getProgress();
    }
    if (stepLabel) {
      const total = this.timeline.events ? this.timeline.events.length : 0;
      const current = index < 0 ? 0 : index + 1;
      stepLabel.textContent = `Step ${current} / ${total}`;
    }
  }
}
