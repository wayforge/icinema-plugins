/* Deterministic update diagnostic. Not a video source; not enabled in the App. */
var plugin = {
    key: 'update-probe',
    apiVersion: 1,
    version: '1.0.2',
    request: function (op) {
        if (op === 'categories') return { value: [{ id: 'probe', name: 'remote-update-1.0.2', parentId: null }] };
        return { value: { error: 'UNSUPPORTED' } };
    },
    parse: function () { throw new Error('No HTTP required'); }
};
