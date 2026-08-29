import { useCallback, useState, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { 
  ReactFlow, 
  Controls, 
  Background, 
  MiniMap, 
  useNodesState, 
  useEdgesState, 
  MarkerType,
  Handle,
  Position,
  Node,
  Edge
} from "@xyflow/react";
import '@xyflow/react/dist/style.css';
import dagre from 'dagre';
import { useStore } from "../store/useStore";
import { ArrowLeft, Info, Eye, Layers, Activity } from "lucide-react";
import { KNOWLEDGE_BASE } from "../shared/knowledge";

// --- Dagre Layout Setup ---
const dagreGraph = new dagre.graphlib.Graph();
dagreGraph.setDefaultEdgeLabel(() => ({}));

const nodeWidth = 240;
const nodeHeight = 100;

const getLayoutedElements = (nodes: Node[], edges: Edge[], direction = 'TB') => {
  const isHorizontal = direction === 'LR';
  dagreGraph.setGraph({ rankdir: direction, ranksep: 100, nodesep: 60 });

  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
  });

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  const newNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    const newNode = {
      ...node,
      targetPosition: isHorizontal ? Position.Left : Position.Top,
      sourcePosition: isHorizontal ? Position.Right : Position.Bottom,
      position: {
        x: nodeWithPosition.x - nodeWidth / 2,
        y: nodeWithPosition.y - nodeHeight / 2,
      },
    };
    return newNode;
  });

  return { nodes: newNodes, edges };
};

// --- Custom Node ---
const CustomNode = ({ data, type, isConnectable }: any) => {
  let bg = "bg-[var(--bg-surface)]";
  let border = "border-[var(--border-ui)]";
  let text = "text-[var(--text-primary)]";
  let shadow = "shadow-sm";
  let glow = "";
  
  const isDimmed = data.dimmed;

  // Make them look like cellular nodes or scientific entities
  if (data.type === "CONDITION" || data.type === "SYMPTOM" || data.type === "MEDICATION") { 
    bg = "bg-[#14201C]"; 
    text = "text-white"; 
    border = "border-[#3D8B7A]/40"; 
    shadow = "shadow-[0_4px_16px_rgba(20,32,28,0.3)]";
  }
  if (data.type === "OBSERVATION") { 
    bg = "bg-[var(--bg-surface)]"; 
    border = "border-[var(--border-ui)]";
    if (data.status === "CONTEXT_IDENTIFIED") { 
      border = "border-[#3D8B7A]"; 
      glow = "shadow-[0_0_16px_rgba(61,139,122,0.2)]";
    }
  }
  if (data.type === "RULE") { 
    bg = "bg-[#6C63D9]/5 backdrop-blur-sm"; 
    border = "border-[#6C63D9]/30"; 
    text = "text-[#6C63D9]"; 
    glow = "shadow-[0_0_20px_rgba(108,99,217,0.15)]";
  }
  if (data.type === "INFERENCE" || data.type === "FINDING") { 
    bg = "bg-[#D9A441]/5 backdrop-blur-sm"; 
    border = "border-[#D9A441]/30"; 
    text = "text-[#D9A441]"; 
    glow = "shadow-[0_0_12px_rgba(217,164,65,0.1)]";
  }
  if (data.type === "GAP") {
    bg = "bg-[#C96778]/5 backdrop-blur-sm";
    border = "border-[#C96778]/30";
    text = "text-[#C96778]";
  }

  return (
    <div className={`px-5 py-4 rounded-[12px] border ${bg} ${border} ${text} text-center min-w-[160px] max-w-[220px] transition-all duration-500 ${shadow} ${glow} ${isDimmed ? 'opacity-20 grayscale scale-95' : 'opacity-100 scale-100 hover:shadow-lg hover:border-[var(--text-primary)] hover:scale-105'}`}>
      <Handle type="target" position={Position.Top} className={`w-2.5 h-2.5 border-2 border-[var(--bg-surface)] ${isDimmed ? 'opacity-0' : 'opacity-100'}`} style={{ background: '#3D8B7A' }} isConnectable={isConnectable} />
      <div className="flex flex-col items-center justify-center">
        <span className={`text-[9px] uppercase font-bold tracking-widest mb-1.5 ${data.type === 'CONDITION' || data.type === 'MEDICATION' || data.type === 'SYMPTOM' ? 'text-white/60' : 'text-[var(--text-muted)]'}`}>{data.type}</span>
        <div className="text-sm font-medium leading-tight font-brand">{data.label.replace(/_/g, ' ')}</div>
      </div>
      <Handle type="source" position={Position.Bottom} className={`w-2.5 h-2.5 border-2 border-[var(--bg-surface)] ${isDimmed ? 'opacity-0' : 'opacity-100'}`} style={{ background: '#3D8B7A' }} isConnectable={isConnectable} />
    </div>
  );
};

const nodeTypes = { custom: CustomNode };

export function GraphPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { cases } = useStore();
  
  const patientCase = cases.find(c => c.id === id);
  const analysis = patientCase?.analysisResult;

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedNodeData, setSelectedNodeData] = useState<any>(null);

  const { initialNodes, initialEdges } = useMemo(() => {
    if (!analysis) return { initialNodes: [], initialEdges: [] };

    const nodes: Node[] = [];
    const edges: Edge[] = [];
    const addedNodeIds = new Set<string>();
    
    patientCase.conditions.forEach(c => {
      const id = `CONDITION:${c.replace(/\s+/g, '_')}`;
      if (!addedNodeIds.has(id)) {
        nodes.push({ id, type: 'custom', position: { x: 0, y: 0 }, data: { label: c, type: 'CONDITION' } });
        addedNodeIds.add(id);
      }
    });

    patientCase.medications.forEach(m => {
      const id = `MED_CLASS:${m.medClass.replace(/\s+/g, '_')}`;
      if (!addedNodeIds.has(id)) {
        nodes.push({ id, type: 'custom', position: { x: 0, y: 0 }, data: { label: m.medClass, type: 'MEDICATION' } });
        addedNodeIds.add(id);
      }
    });
    
    patientCase.observations.forEach(o => {
      const id = `OBSERVATION:${o.name}:HIGH`; 
      if (!addedNodeIds.has(id)) {
        nodes.push({ id, type: 'custom', position: { x: 0, y: 0 }, data: { label: o.name, type: 'OBSERVATION' } });
        addedNodeIds.add(id);
      }
    });

    analysis.inferences.forEach(inf => {
      const rule = KNOWLEDGE_BASE.find(r => r.id === inf.sourceRule);
      const ruleId = `RULE:${inf.sourceRule}`;
      
      if (!addedNodeIds.has(ruleId) && rule) {
        nodes.push({ id: ruleId, type: 'custom', position: { x: 0, y: 0 }, data: { label: rule.name, type: 'RULE', explanation: rule.explanation } });
        addedNodeIds.add(ruleId);
      }

      if (!addedNodeIds.has(inf.fact)) {
        nodes.push({ id: inf.fact, type: 'custom', position: { x: 0, y: 0 }, data: { label: inf.fact, type: inf.fact.startsWith('FINDING_STATUS') ? 'FINDING' : 'INFERENCE' } });
        addedNodeIds.add(inf.fact);
      }
      
      inf.parentFacts.forEach(pf => {
        if (addedNodeIds.has(pf) || addedNodeIds.has(pf.replace(':NORMAL', ':HIGH'))) {
           const source = addedNodeIds.has(pf) ? pf : pf.replace(':NORMAL', ':HIGH');
           edges.push({ id: `${source}-${ruleId}`, source, target: ruleId });
        }
      });
      edges.push({ id: `${ruleId}-${inf.fact}`, source: ruleId, target: inf.fact });
    });

    return { initialNodes: nodes, initialEdges: edges };
  }, [analysis, patientCase]);

  const { nodes: layoutedNodes, edges: layoutedEdges } = useMemo(() => {
    if (initialNodes.length === 0) return { nodes: [], edges: [] };
    
    const formattedEdges = initialEdges.map(edge => ({
      ...edge,
      labelStyle: { fontSize: 10, fill: '#6C63D9', fontWeight: 600, fontFamily: 'Geist Mono, monospace' },
      labelBgStyle: { fill: 'var(--bg-surface)', fillOpacity: 0.9, rx: 4 },
      labelBgPadding: [4, 4] as [number, number],
      animated: true,
      style: { stroke: 'var(--border-ui)', strokeWidth: 1.5, strokeDasharray: '4 4' },
      markerEnd: { type: MarkerType.ArrowClosed, color: 'var(--border-ui)' },
      data: { dimmed: false }
    }));

    return getLayoutedElements(initialNodes, formattedEdges);
  }, [initialNodes, initialEdges]);

  const [nodes, setNodes, onNodesChange] = useNodesState(layoutedNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(layoutedEdges);

  if (!patientCase || !analysis) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg-main)] text-[var(--text-primary)]">
        <h2 className="text-xl font-medium mb-4 font-brand">No Graph Data</h2>
        <button onClick={() => navigate(-1)} className="text-[#3D8B7A] font-medium hover:underline">Go Back</button>
      </div>
    );
  }

  useEffect(() => {
    if (!selectedNodeId) {
      setNodes(nds => nds.map(n => ({ ...n, data: { ...n.data, dimmed: false } })));
      setEdges(eds => eds.map(e => ({ 
        ...e, 
        animated: true, 
        style: { stroke: 'var(--border-ui)', strokeWidth: 1.5, strokeDasharray: '4 4' },
        markerEnd: { type: MarkerType.ArrowClosed, color: 'var(--border-ui)' }
      })));
      return;
    }

    const connectedNodeIds = new Set<string>();
    connectedNodeIds.add(selectedNodeId);

    let changed = true;
    while (changed) {
      changed = false;
      edges.forEach(edge => {
        if (connectedNodeIds.has(edge.source) && !connectedNodeIds.has(edge.target)) {
          connectedNodeIds.add(edge.target);
          changed = true;
        }
        if (connectedNodeIds.has(edge.target) && !connectedNodeIds.has(edge.source)) {
          connectedNodeIds.add(edge.source);
          changed = true;
        }
      });
    }

    setNodes(nds => nds.map(n => ({
      ...n,
      data: { ...n.data, dimmed: !connectedNodeIds.has(n.id) }
    })));

    setEdges(eds => eds.map(e => {
      const isConnected = connectedNodeIds.has(e.source) && connectedNodeIds.has(e.target);
      return {
        ...e,
        animated: isConnected,
        style: { 
          stroke: isConnected ? '#3D8B7A' : 'var(--border-ui)', 
          strokeWidth: isConnected ? 2 : 1,
          strokeDasharray: isConnected ? 'none' : '4 4'
        },
        markerEnd: { 
          type: MarkerType.ArrowClosed, 
          color: isConnected ? '#3D8B7A' : 'var(--border-ui)' 
        }
      };
    }));
  }, [selectedNodeId, layoutedEdges]);

  const onNodeClick = useCallback((event: any, node: any) => {
    if (selectedNodeId === node.id) {
      setSelectedNodeId(null);
      setSelectedNodeData(null);
    } else {
      setSelectedNodeId(node.id);
      setSelectedNodeData(node.data);
    }
  }, [selectedNodeId]);
  
  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null);
    setSelectedNodeData(null);
  }, []);

  return (
    <div className="flex flex-col h-screen w-full bg-[var(--bg-main)] relative overflow-hidden font-sans">
      {/* Background Biological Mesh */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at center, #14201C 1px, transparent 1px)', backgroundSize: '24px 24px' }} />

      <div className="absolute top-6 left-6 z-10 flex items-center gap-4">
        <button 
          onClick={() => navigate(`/cases/${id}`)}
          className="bg-[var(--bg-surface)]/90 backdrop-blur-md border border-[var(--border-ui)] text-[var(--text-primary)] px-5 py-2.5 rounded-[8px] shadow-sm text-sm font-medium flex items-center hover:bg-[var(--bg-soft)] transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Synthesis
        </button>
        {selectedNodeId && (
          <div className="bg-[#14201C] text-white px-5 py-2.5 rounded-[8px] shadow-lg shadow-[#14201C]/20 text-sm font-medium flex items-center animate-in fade-in zoom-in duration-200">
            <Eye className="w-4 h-4 mr-2" /> Biological Pathway Focus Active
          </div>
        )}
      </div>

      <div className="flex-1 w-full relative z-0">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={onNodeClick}
          onPaneClick={onPaneClick}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          minZoom={0.1}
          maxZoom={1.5}
          proOptions={{ hideAttribution: true }}
          className="bg-transparent"
        >
          <Controls className="bg-[var(--bg-surface)] border border-[var(--border-ui)] shadow-sm rounded-[8px] overflow-hidden" showInteractive={false} />
          <MiniMap 
            zoomable 
            pannable 
            nodeClassName={(n) => n.data.dimmed ? 'bg-[var(--border-ui)] opacity-20' : 'bg-[#3D8B7A]'} 
            className="border border-[var(--border-ui)] shadow-sm rounded-[12px] overflow-hidden bg-[var(--bg-surface)]"
          />
          <Background color="var(--border-ui)" gap={24} size={1} />
        </ReactFlow>
      </div>

      {selectedNodeData && (
        <div className="absolute top-6 right-6 z-10 w-[380px] bg-[var(--bg-surface)]/95 backdrop-blur-xl border border-[var(--border-ui)] rounded-[16px] shadow-2xl overflow-hidden animate-in slide-in-from-right-8 duration-300">
          <div className="p-5 border-b border-[var(--border-ui)] flex justify-between items-center bg-[var(--bg-main)]/50">
            <h3 className="font-semibold text-[var(--text-primary)] font-brand flex items-center">
              <Activity className="w-4 h-4 mr-2 text-[#3D8B7A]" />
              Entity Inspector
            </h3>
            <button onClick={() => {
              setSelectedNodeData(null);
              setSelectedNodeId(null);
            }} className="w-8 h-8 flex items-center justify-center rounded-[8px] hover:bg-[var(--bg-soft)] text-[var(--text-muted)] transition-colors">&times;</button>
          </div>
          <div className="p-6 space-y-6">
            <div>
              <div className="text-[10px] uppercase font-bold text-[var(--text-muted)] tracking-widest mb-1.5">Classification</div>
              <div className="text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-soft)] inline-block px-3 py-1 rounded-[6px] border border-[var(--border-ui)] tracking-wider">
                {selectedNodeData.type}
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold text-[var(--text-muted)] tracking-widest mb-1.5">Identifier</div>
              <div className="text-xl text-[var(--text-primary)] font-brand leading-tight">
                {selectedNodeData.label.replace(/_/g, ' ')}
              </div>
            </div>
            {selectedNodeData.explanation && (
              <div>
                <div className="text-[10px] uppercase font-bold text-[var(--text-muted)] tracking-widest mb-1.5 flex items-center">
                  <Layers className="w-3 h-3 mr-1" /> Engine Reasoning
                </div>
                <div className="text-sm text-[var(--text-primary)] leading-relaxed p-4 bg-[var(--bg-main)] rounded-[8px] border border-[var(--border-ui)]">
                  {selectedNodeData.explanation}
                </div>
              </div>
            )}
            
            <div className="pt-4 border-t border-[var(--border-ui)]">
               <p className="text-xs text-[var(--text-muted)] flex items-center">
                 <Info className="w-3.5 h-3.5 mr-1.5" /> Click biological canvas to clear focus.
               </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
