import React, { useState, useEffect } from 'react';
import { invoke } from '@forge/bridge';
import ForgeReconciler, {
  Text,
  Badge,
  Stack,
  Inline,
  Box,
  Heading,
  Button,
  ProgressBar,
  Lozenge,
  SectionMessage,
} from '@forge/react';

const Panel = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    invoke('getPanelData').then(result => {
      setData(result);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return <Text>Loading Ralph status...</Text>;
  }

  if (!data.configured) {
    return (
      <SectionMessage appearance="information">
        <Text>Ralph Platform is not configured for this project.</Text>
      </SectionMessage>
    );
  }

  if (!data.ticket) {
    return (
      <Stack space="space.100">
        <Text>No Ralph activity for this ticket yet.</Text>
        <Text size="small" color="color.text.subtlest">
          Move this ticket to "Refinement" to start AI analysis.
        </Text>
      </Stack>
    );
  }

  const { ticket } = data;
  const confidence = ticket.confidenceScore || 0;

  return (
    <Stack space="space.200">
      {/* Status */}
      <Inline spread="space-between" alignBlock="center">
        <Heading size="small">Ralph</Heading>
        <StatusLozenge status={ticket.status} />
      </Inline>

      {/* Confidence Score */}
      {confidence > 0 && (
        <Stack space="space.050">
          <Inline spread="space-between">
            <Text size="small">Confidence</Text>
            <Text size="small" weight="bold">{confidence}%</Text>
          </Inline>
          <ProgressBar value={confidence / 100} />
        </Stack>
      )}

      {/* Track Info */}
      {ticket.trackId && (
        <Box padding="space.100" backgroundColor="color.background.neutral">
          <Stack space="space.050">
            <Text size="small" weight="bold">Track: {ticket.trackId}</Text>
            {ticket.repoName && (
              <Text size="small" color="color.text.subtlest">Repo: {ticket.repoName}</Text>
            )}
          </Stack>
        </Box>
      )}

      {/* Actions */}
      <Inline space="space.100">
        {ticket.status === 'backlog' && (
          <Button appearance="primary" onClick={() => {}}>
            Start Refinement
          </Button>
        )}
        {ticket.status === 'refining' && (
          <Button appearance="primary" onClick={() => {}}>
            Ask More Questions
          </Button>
        )}
        {confidence >= 80 && ticket.status === 'refining' && (
          <Button appearance="primary" onClick={() => {}}>
            Start Ralph
          </Button>
        )}
      </Inline>
    </Stack>
  );
};

const StatusLozenge = ({ status }) => {
  const map = {
    backlog: { text: 'Backlog', appearance: 'default' },
    refining: { text: 'Refining', appearance: 'inprogress' },
    ready: { text: 'Ready', appearance: 'new' },
    planning: { text: 'Planning', appearance: 'inprogress' },
    building: { text: 'Building', appearance: 'inprogress' },
    reviewing: { text: 'In Review', appearance: 'moved' },
    needs_input: { text: 'Needs Input', appearance: 'removed' },
    done: { text: 'Done', appearance: 'success' },
  };
  const config = map[status] || { text: status, appearance: 'default' };
  return <Lozenge text={config.text} appearance={config.appearance} />;
};

ForgeReconciler.render(<Panel />);
