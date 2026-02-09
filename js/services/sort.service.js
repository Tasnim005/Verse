// sort.service.js
export const sortService = {
    sortByDate(items, direction = 'desc', field = 'createdAt') {
        return [...items].sort((a, b) => {
            if (direction === 'desc') {
                return b[field] - a[field];
            }
            return a[field] - b[field];
        });
    },

    groupByCategory(items) {
        return items.reduce((groups, item) => {
            const category = item.categoryId || 'unsorted';
            if (!groups[category]) groups[category] = [];
            groups[category].push(item);
            return groups;
        }, {});
    }
};