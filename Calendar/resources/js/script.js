var events = [];
var editingEventIndex = null;

function updateLocationOptions(value) {
    var locationBlock = document.getElementById('location_block');
    var remoteBlock = document.getElementById('remote_block');
    var locationInput = document.getElementById('event_location');
    var remoteInput = document.getElementById('event_remote_url');

    if (value === 'in-person') {
       
        locationBlock.style.display = 'block';
        remoteBlock.style.display = 'none';
        
        locationInput.setAttribute('required', 'true');
        remoteInput.removeAttribute('required');
    } else {
        locationBlock.style.display = 'none';
        remoteBlock.style.display = 'block';
        
        locationInput.removeAttribute('required');
        remoteInput.setAttribute('required', 'true');
    }
}

// 2. Save Event
function saveEvent() {
    var form = document.getElementById('event_form');
    var eventModality = document.getElementById('event_modality').value;
    var eventRemoteUrl = document.getElementById('event_remote_url');

    if (eventModality === 'remote') {
        var urlPattern = /^https?:\/\/(www\.)?[a-zA-Z0-9\-]+\.[a-zA-Z]{2,}.*$/;
        var urlValue = eventRemoteUrl.value;
        
        if (!urlValue) {
            alert('Please enter a Remote URL');
            eventRemoteUrl.focus();
            return;
        }
        
        if (!urlPattern.test(urlValue)) {
            alert('Please enter a valid URL starting with http:// or https:// (e.g., https://zoom.us)');
            eventRemoteUrl.focus();
            return;
        }
    }
   
    if (!form.checkValidity()) {
        form.reportValidity(); 
        return; 
    }

    var eventName = document.getElementById('event_name').value;
    var eventWeekday = document.getElementById('event_weekday').value;
    var eventTime = document.getElementById('event_time').value;
    var eventModality = document.getElementById('event_modality').value;
    var eventCategory = document.getElementById('event_category').value;
    var eventLocation = document.getElementById('event_location').value;
    var eventRemoteUrl = document.getElementById('event_remote_url').value;
    var eventAttendees = document.getElementById('event_attendees').value;

    var finalLocation = eventModality === 'in-person' ? eventLocation : null;
    var finalRemoteUrl = eventModality === 'remote' ? eventRemoteUrl : null;

    var newEvent = {
        name: eventName,
        weekday: eventWeekday,
        time: eventTime,
        modality: eventModality,
        category: eventCategory,
        location: finalLocation,
        remote_url: finalRemoteUrl,
        attendees: eventAttendees
    };

    if (editingEventIndex !== null) {
        events[editingEventIndex] = newEvent;
        console.log("Updated Event at index", editingEventIndex, ":", events);
        
        refreshCalendar();
        
        editingEventIndex = null;
    } else {
        events.push(newEvent);
        console.log("Updated Events Array:", events);
        
        addEventToCalendarUI(newEvent, events.length - 1);
    }

    form.reset();
    
    updateLocationOptions('in-person');

    var myModalElement = document.getElementById('event_modal');
    var myModal = bootstrap.Modal.getOrCreateInstance(myModalElement);
    myModal.hide();
}

function createEventCard(eventDetails, eventIndex) {
    var card = document.createElement('div');
    card.classList = 'event row border rounded m-1 py-1';

    var categoryColors = {
        'academic': '#D4E6F1',    
        'work': '#FADBD8',        
        'personal': '#D5F4E6',     
        'social': '#FCF3CF',      
        'health': '#E8DAEF'       
    };

    var bgColor = categoryColors[eventDetails.category] || '#F8F9FA'; 
    card.style.backgroundColor = bgColor;
    
    card.style.cursor = 'pointer';
    
    card.addEventListener('click', function() {
        openEditModal(eventIndex);
    });

    var info = document.createElement('div');
    
    var locationDisplay = "";
    if (eventDetails.modality === 'in-person') {
        locationDisplay = `Location: ${eventDetails.location}`;
    } else {
        locationDisplay = `URL: ${eventDetails.remote_url}`;
    }

    info.innerHTML = `
        <strong>${eventDetails.name}</strong><br>
        <span class="text-muted">${eventDetails.time}</span><br>
        <span>${locationDisplay}</span><br>
        <small>Attendees: ${eventDetails.attendees}</small>
    `;

    card.appendChild(info);
    return card;
}

function addEventToCalendarUI(eventInfo, eventIndex) {
    var eventCard = createEventCard(eventInfo, eventIndex);
    var dayId = eventInfo.weekday.toLowerCase();
    var dayColumn = document.getElementById(dayId);

    if (dayColumn) {
        dayColumn.appendChild(eventCard);
    }
}

function openEditModal(eventIndex) {
    editingEventIndex = eventIndex;
    
    var event = events[eventIndex];
    
    document.getElementById('event_name').value = event.name;
    document.getElementById('event_weekday').value = event.weekday;
    document.getElementById('event_time').value = event.time;
    document.getElementById('event_modality').value = event.modality;
    document.getElementById('event_category').value = event.category;
    document.getElementById('event_attendees').value = event.attendees;
    
    if (event.modality === 'in-person') {
        document.getElementById('event_location').value = event.location;
        document.getElementById('event_remote_url').value = '';
    } else {
        document.getElementById('event_location').value = '';
        document.getElementById('event_remote_url').value = event.remote_url;
    }
    
    updateLocationOptions(event.modality);
    
    document.getElementById('eventModalLabel').textContent = 'Update Event';
    
    var myModalElement = document.getElementById('event_modal');
    var myModal = bootstrap.Modal.getOrCreateInstance(myModalElement);
    myModal.show();
}

function refreshCalendar() {
    var days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    
    days.forEach(function(day) {
        var dayColumn = document.getElementById(day);
        if (dayColumn) {
            var dayHeader = dayColumn.querySelector('.day');
            dayColumn.innerHTML = '';
            dayColumn.appendChild(dayHeader);
        }
    });
    
    events.forEach(function(event, index) {
        addEventToCalendarUI(event, index);
    });
}

function resetModalForCreate() {
    editingEventIndex = null;
    
    document.getElementById('eventModalLabel').textContent = 'Create Event';
    
    document.getElementById('event_form').reset();
    
    updateLocationOptions('in-person');
}