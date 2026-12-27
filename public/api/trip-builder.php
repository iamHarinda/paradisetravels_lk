<?php
// Server limits mirror the existing TripBuilder fields; no new business limits are introduced.
declare(strict_types=1);
require __DIR__ . '/_lead.php';

pt_handle('trip-builder', 'Trip plan request', [
    'startDate' => 20, 'month' => 20, 'flexible' => 10, 'days' => 3, 'adults' => 3, 'children' => 2,
    'childAges' => 100, 'occasion' => 40, 'interests' => -1, 'style' => 40, 'hotelClass' => 40,
    'transport' => 40, 'needFlights' => 10, 'needVisa' => 10, 'where' => 200, 'tour' => 200, 'notes' => 3000,
], function (array $data, bool $ko): array {
    $errors = [];
    $invalid = $ko ? '표시된 항목을 확인해 주세요.' : 'Please choose a valid value within the form limits.';
    foreach (['days' => [1,90,false], 'adults' => [1,100,true], 'children' => [0,50,false]] as $name => [$min,$max,$required]) {
        $value = $data[$name];
        if ($value === '' && !$required) continue;
        if (!ctype_digit($value) || (int) $value < $min || (int) $value > $max) $errors[$name] = $invalid;
    }
    if ($data['startDate'] !== '') {
        $date = DateTimeImmutable::createFromFormat('!Y-m-d', $data['startDate']);
        if (!$date || $date->format('Y-m-d') !== $data['startDate']) $errors['startDate'] = $invalid;
    }
    $choices = [
        'month' => ['January','February','March','April','May','June','July','August','September','October','November','December'],
        'occasion' => ['Holiday','Honeymoon','Family','Solo','Friends','Group','Corporate'],
        'style' => ['Budget','Comfort','Luxury'],
        'hotelClass' => ['3-star','4-star','5-star','Boutique','Mix'],
        'transport' => ['Private car & driver','Car + scenic train','Not sure — advise me'],
        'flexible' => ['yes'], 'needFlights' => ['yes'], 'needVisa' => ['yes'],
    ];
    foreach ($choices as $name => $values) if ($data[$name] !== '' && !in_array($data[$name], $values, true)) $errors[$name] = $invalid;
    $interests = ['Culture & heritage','Wildlife safaris','Beaches','Tea country','Ayurveda','Adventure','Food','Surfing','Pilgrimage','Whale watching'];
    foreach ($data['interests'] as $interest) if (!in_array($interest, $interests, true)) $errors['interests'] = $invalid;
    return $errors;
});
